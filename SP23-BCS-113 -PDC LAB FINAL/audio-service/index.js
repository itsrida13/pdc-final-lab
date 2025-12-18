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

function processAudio(call, callback) {
    const { audio_data, target_language } = call.request;
    console.log(`[AudioService] Received audio data size: ${audio_data.length} bytes for target: ${target_language}`);

    // In a real generic scenario, we would process the audio.
    // Here we just return the same audio data (or slightly modified/dummy data) as "translated" audio.
    // To simulate "processing", we can just return the input audio as if it was the output.

    callback(null, {
        audio_data: audio_data, // Echo back the audio
        processing_info: `Processed for ${target_language} (Mock)`
    });
}

function main() {
    const server = new grpc.Server();
    server.addService(chatProto.AudioService.service, { ProcessAudio: processAudio });
    const bindAddr = '0.0.0.0:50052';
    server.bindAsync(bindAddr, grpc.ServerCredentials.createInsecure(), () => {
        console.log(`Audio Service running at ${bindAddr}`);
        server.start();
    });
}

main();
