document.addEventListener('DOMContentLoaded', () => {
    const fish = document.getElementById('fish');
    const chatBox = document.getElementById('chat-box');
    const input = document.getElementById('user-input');
    const btn = document.getElementById('send-btn');
    const vocalizer = document.getElementById('vocalizer');

    async function sendToSanchous() {
        const text = input.value.trim();
        if (!text) return;
        
        appendMessage('Вы', text, 'msg-user');
        input.value = '';
        input.disabled = true;
        btn.disabled = true;

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            
            const data = await response.json();
            
            if (data.error) {
                appendMessage('Ошибка', data.error, 'msg-bot');
            } else {
                appendMessage('Санчоус', data.text, 'msg-bot');
                if (data.audio) playAudio(data.audio);
            }
        } catch (e) {
            appendMessage('Система', 'Связь с Санчоусом потеряна (Сервер упал).', 'msg-bot');
        } finally {
            input.disabled = false;
            btn.disabled = false;
            input.focus();
        }
    }

    function appendMessage(sender, text, className) {
        const p = document.createElement('p');
        p.className = className;
        p.innerHTML = `<strong>${sender}:</strong> ${text}`;
        chatBox.appendChild(p);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    // Функция добавления WAV-заголовка к LINEAR16 (24kHz, Mono, 16-bit)
    function createWavBlob(base64) {
        const binaryString = atob(base64);
        const dataLength = binaryString.length;
        const buffer = new ArrayBuffer(44 + dataLength);
        const view = new DataView(buffer);

        // Вспомогательная функция для записи строк
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };

        const sampleRate = 24000;
        const numChannels = 1;
        const bitsPerSample = 16;
        const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
        const blockAlign = numChannels * (bitsPerSample / 8);

        writeString(0, 'RIFF');
        view.setUint32(4, 36 + dataLength, true); // chunkSize
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true); // subchunk1Size
        view.setUint16(20, 1, true); // audioFormat (PCM)
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, byteRate, true);
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, bitsPerSample, true);
        writeString(36, 'data');
        view.setUint32(40, dataLength, true);

        // Запись самих аудиоданных
        const audioData = new Uint8Array(buffer, 44);
        for (let i = 0; i < dataLength; i++) {
            audioData[i] = binaryString.charCodeAt(i);
        }

        return new Blob([buffer], { type: 'audio/wav' });
    }

    function playAudio(base64) {
        try {
            const blob = createWavBlob(base64);
            const url = URL.createObjectURL(blob);
            const audio = new Audio(url);

            audio.onplay = () => {
                fish.classList.add('shake');
                vocalizer.classList.remove('hidden');
            };
            
            audio.onended = () => {
                fish.classList.remove('shake');
                vocalizer.classList.add('hidden');
                URL.revokeObjectURL(url); // Очистка памяти
            };

            audio.play();
        } catch (e) {
            console.error("Ошибка воспроизведения аудио:", e);
        }
    }

    btn.onclick = sendToSanchous;
    input.onkeypress = (e) => { if (e.key === 'Enter') sendToSanchous(); };
});