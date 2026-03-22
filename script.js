const fish = document.getElementById('fish');
const chatBox = document.getElementById('chat-box');
const input = document.getElementById('user-input');
const btn = document.getElementById('send-btn');
const vocalizer = document.getElementById('vocalizer');

async function sendToSanchous() {
    const text = input.value;
    if (!text) return;
    
    appendMessage('Вы', text);
    input.value = '';

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });
        
        const data = await response.json();
        
        appendMessage('Санчоус', data.text);
        if (data.audio) playAudio(data.audio);
        
    } catch (e) {
        appendMessage('Ошибка', 'Санчоус сдох или сервер упал.');
    }
}

function appendMessage(sender, text) {
    const p = document.createElement('p');
    p.innerHTML = `<strong>${sender}:</strong> ${text}`;
    chatBox.appendChild(p);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function playAudio(base64) {
    const binary = atob(base64);
    const array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
    
    const blob = new Blob([array], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);

    audio.onplay = () => {
        fish.classList.add('shake');
        vocalizer.classList.remove('hidden');
    };
    
    audio.onended = () => {
        fish.classList.remove('shake');
        vocalizer.classList.add('hidden');
    };

    audio.play();
}

btn.onclick = sendToSanchous;
input.onkeypress = (e) => e.key === 'Enter' && sendToSanchous();