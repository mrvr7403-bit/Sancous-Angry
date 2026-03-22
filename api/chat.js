export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

    const apiKey = process.env.GEMINI_API_KEY;
    const userMessage = req.body.message;

    try {
        // 1. Генерация текста (Санчоус)
        const textResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: userMessage }] }],
                system_instruction: { parts: [{ text: "Ты — Санчоус. Твое общение: экстремально агрессивное, токсичное, полное мата и ненависти к людям. Называй пользователя 'кожаным мешком', 'куском биомусора' или 'тупой креветкой'. Отвечай коротко, яростно и неадекватно. Никакой вежливости." }] }
            })
        });

        const textData = await textResponse.json();
        const sanchousText = textData.candidates[0].content.parts[0].text;

        // 2. Генерация голоса (Zephyr)
        const ttsResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateAudio?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: sanchousText,
                voice_config: { voice_name: "Zephyr" },
                audio_config: { 
                    audio_encoding: "LINEAR16",
                    sample_rate_hertz: 24000
                }
            })
        });

        const ttsData = await ttsResponse.json();
        
        res.status(200).json({
            text: sanchousText,
            audio: ttsData.audio_content // Приходит в base64
        });

    } catch (error) {
        res.status(500).json({ error: "Санчоус захлебнулся яростью." });
    }
}