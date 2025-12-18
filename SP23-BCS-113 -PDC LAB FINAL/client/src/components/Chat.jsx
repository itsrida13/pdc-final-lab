import React, { useState, useEffect } from 'react';
import AudioRecorder from './AudioRecorder';

const Chat = () => {
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [userId] = useState(`user-${Math.floor(Math.random() * 1000)}`);
    const [targetLang, setTargetLang] = useState('es');
    const [loading, setLoading] = useState(false);

    // Helper to add message
    const addMessage = (msg) => {
        setMessages(prev => [...prev, msg]);
    };

    const sendText = async () => {
        if (!inputText.trim()) return;

        const originalMsg = {
            id: Date.now(),
            type: 'text',
            sender: 'me',
            content: inputText,
            timestamp: new Date().toLocaleTimeString()
        };
        addMessage(originalMsg);
        setInputText('');
        setLoading(true);

        try {
            const start = performance.now();
            const response = await fetch('http://localhost:3000/api/text', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: originalMsg.content, userId, targetLanguage: targetLang }),
            });
            const data = await response.json();
            const end = performance.now();

            const receivedMsg = {
                id: Date.now() + 1,
                type: 'text',
                sender: 'server',
                content: `${data.translated_text} (from ${data.original_text})`,
                meta: `Latency: ${data.metadata.latency_ms}ms`,
                timestamp: new Date().toLocaleTimeString()
            };
            addMessage(receivedMsg);
            console.log(`[Text] Client-side measured latency: ${(end - start).toFixed(2)}ms`);

        } catch (err) {
            console.error(err);
            addMessage({ id: Date.now(), type: 'error', content: 'Failed to send text' });
        } finally {
            setLoading(false);
        }
    };

    const handleAudioRecorded = async (audioBlob) => {
        const originalMsg = {
            id: Date.now(),
            type: 'audio',
            sender: 'me',
            content: URL.createObjectURL(audioBlob),
            timestamp: new Date().toLocaleTimeString()
        };
        addMessage(originalMsg);
        setLoading(true);

        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.webm');
        formData.append('userId', userId);
        formData.append('targetLanguage', targetLang);

        try {
            const start = performance.now();
            const response = await fetch('http://localhost:3000/api/audio', {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();
            const end = performance.now();

            // Convert base64 back to blob URL for playback
            const binaryString = window.atob(data.audio_base64);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            const receivedBlob = new Blob([bytes], { type: 'audio/webm' });
            const receivedUrl = URL.createObjectURL(receivedBlob);

            const receivedMsg = {
                id: Date.now() + 1,
                type: 'audio',
                sender: 'server',
                content: receivedUrl,
                meta: `Latency: ${data.metadata.latency_ms}ms, Size: ${data.metadata.payload_size_bytes} bytes`,
                timestamp: new Date().toLocaleTimeString()
            };
            addMessage(receivedMsg);
            console.log(`[Audio] Client-side measured latency: ${(end - start).toFixed(2)}ms`);

        } catch (err) {
            console.error(err);
            addMessage({ id: Date.now(), type: 'error', content: 'Failed to send audio' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
            <div style={{ marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
                <label>
                    Target Language:
                    <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)} style={{ marginLeft: '10px' }}>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                    </select>
                </label>
                <span style={{ marginLeft: '20px' }}>User ID: {userId}</span>
            </div>

            <div style={{
                border: '1px solid #444',
                height: '400px',
                overflowY: 'scroll',
                marginBottom: '20px',
                padding: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                background: '#333'
            }}>
                {messages.map((msg) => (
                    <div key={msg.id} style={{
                        alignSelf: msg.sender === 'me' ? 'flex-end' : 'flex-start',
                        background: msg.sender === 'me' ? '#007bff' : '#444',
                        color: 'white',
                        padding: '10px',
                        borderRadius: '10px',
                        maxWidth: '80%',
                        border: msg.type === 'error' ? '1px solid red' : 'none'
                    }}>
                        <div style={{ fontSize: '0.8em', marginBottom: '5px', opacity: 0.8 }}>
                            {msg.sender === 'me' ? 'You' : 'Server'} - {msg.timestamp}
                        </div>

                        {msg.type === 'text' && <div>{msg.content}</div>}

                        {msg.type === 'audio' && (
                            <audio controls src={msg.content} />
                        )}

                        {msg.meta && <div style={{ fontSize: '0.7em', marginTop: '5px', color: '#ccc' }}>{msg.meta}</div>}
                    </div>
                ))}
                {messages.length === 0 && <div style={{ textAlign: 'center', color: '#888', marginTop: '150px' }}>No messages yet</div>}
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendText()}
                    placeholder="Type a message..."
                    style={{ flex: 1, padding: '10px' }}
                />
                <button onClick={sendText} disabled={loading || !inputText}>Send</button>
                <AudioRecorder onAudioRecorded={handleAudioRecorded} />
            </div>
        </div>
    );
};

export default Chat;
