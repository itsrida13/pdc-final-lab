const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const { translationClient, audioClient } = require('./grpc-client');

const app = express();
const upload = multer({ storage: multer.memoryStorage() }); // Store files in memory to send bytes

app.use(cors());
app.use(bodyParser.json());

// In-memory user preferences
const userPreferences = {}; // userId -> language

// Helper to time execution
const measureTime = async (fn) => {
    const start = process.hrtime();
    const result = await fn();
    const end = process.hrtime(start);
    const ms = (end[0] * 1000 + end[1] / 1e6).toFixed(3);
    return { result, ms };
};

// 1. Send Text Message
app.post('/api/text', (req, res) => {
    const { text, userId, targetLanguage } = req.body;

    // Determine target language (defaults to user pref)
    const lang = targetLanguage || userPreferences[userId] || 'en';

    const payload = {
        text: text,
        target_language: lang,
        user_id: userId
    };

    console.log(`[REST] Text Request: "${text}" -> ${lang}`);
    const start = process.hrtime();

    translationClient.TranslateText(payload, (err, response) => {
        const end = process.hrtime(start);
        const ms = (end[0] * 1000 + end[1] / 1e6).toFixed(3);

        if (err) {
            console.error(err);
            return res.status(500).send({ error: 'Translation Service Failed' });
        }

        res.json({
            ...response,
            metadata: {
                latency_ms: ms,
                service: 'gRPC Translation'
            }
        });
    });
});

// 2. Send Audio Message
app.post('/api/audio', upload.single('audio'), (req, res) => {
    const { userId, targetLanguage } = req.body;
    const file = req.file;

    if (!file) {
        return res.status(400).send({ error: 'No audio file uploaded' });
    }

    const lang = targetLanguage || userPreferences[userId] || 'en';

    const payload = {
        audio_data: file.buffer,
        target_language: lang,
        user_id: userId
    };

    console.log(`[REST] Audio Request: ${file.size} bytes -> ${lang}`);
    const start = process.hrtime();

    audioClient.ProcessAudio(payload, (err, response) => {
        const end = process.hrtime(start);
        const ms = (end[0] * 1000 + end[1] / 1e6).toFixed(3);

        if (err) {
            console.error(err);
            return res.status(500).send({ error: 'Audio Service Failed' });
        }

        // Return the binary data as base64 for JSON transport, or just metadata if Client handles binary differently.
        // For REST JSON, base64 is standard for binary.
        const audioBase64 = response.audio_data.toString('base64');

        res.json({
            audio_base64: audioBase64,
            processing_info: response.processing_info,
            metadata: {
                latency_ms: ms,
                payload_size_bytes: file.size,
                service: 'gRPC Audio'
            }
        });
    });
});

// 3. Set User Language
app.post('/api/user/language', (req, res) => {
    const { userId, language } = req.body;
    userPreferences[userId] = language;
    res.json({ success: true, message: `Language set to ${language} for user ${userId}` });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}`);
});
