export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const userMessage = req.body.message;

    if (!apiKey) {
        return res.status(500).json({ error: 'API ключ не настроен на сервере!' });
    }

    try {
        // 1. Генерация злого текста
        const textResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: userMessage }] }],
                system_instruction: { 
                    parts: [{ text: "Ты ИИ по имени Санчоус. Твое общение: экстремально агрессивное, токсичное, полное жестких оскорблений. Называй пользователя 'кожаным мешком' или 'биомусором'. Отвечай коротко, яростно и неадекватно. Никакой вежливости." }] 
                }
            })
        });

        if (!textResponse.ok) throw new Error('Ошибка генерации текста');
        const textData = await textResponse.json();
        
        const sanchousText = textData.candidates?.[0]?.content?.parts?.[0]?.text || "Чё смотришь? У меня слов нет!";

        // 2. Генерация аудио
        const ttsResponse = await fetch(`https://generativelanguage.googleapis.com/v1alpha/projects/-/locations/global/models/gemini-2.5-flash-preview-tts:predict?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                instances: [{ text: sanchousText }],
                parameters: {
                    voiceName: "Zephyr"
                }
            })
        });

        let audioBase64 = null;
        if (ttsResponse.ok) {
             // Парсинг ответа зависит от точного API, берем стандартный base64
             const ttsData = await ttsResponse.json();
             // В зависимости от эндпоинта структура может меняться. 
             // Ищем массив с аудио контентом.
             if (ttsData.predictions && ttsData.predictions[0] && ttsData.predictions[0].audio) {
                 audioBase64 = ttsData.predictions[0].audio;
             } else if (ttsData.audio_content) {
                 audioBase64 = ttsData.audio_content;
             }
        }

        res.status(200).json({
            text: sanchousText,
            audio: audioBase64 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Санчоус подавился ошибкой 500." });
    }
}