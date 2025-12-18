const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, '../protos/chat.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});
const chatProto = grpc.loadPackageDefinition(packageDefinition).chat;

const translations = {
    'es': (text) => `[ES] ${text}`,
    'fr': (text) => `[FR] ${text}`,
    'de': (text) => `[DE] ${text}`,
    'default': (text) => `[Translated] ${text}`
};

function translateText(call, callback) {
    const { text, target_language } = call.request;
    console.log(`[TranslationService] Received text: "${text}" for target: ${target_language}`);
    
    // Simulate processing time
    // setTimeout(() => {
        const translateFn = translations[target_language] || translations['default'];
        const translatedText = translateFn(text);
        
        callback(null, {
            translated_text: translatedText,
            original_text: text,
            detected_language: 'en' // Mock detection
        });
    // }, 50); // Small artificial delay if needed
}

function main() {
    const server = new grpc.Server();
    server.addService(chatProto.TranslationService.service, { TranslateText: translateText });
    const bindAddr = '0.0.0.0:50051';
    server.bindAsync(bindAddr, grpc.ServerCredentials.createInsecure(), () => {
        console.log(`Translation Service running at ${bindAddr}`);
        server.start();
    });
}

main();
