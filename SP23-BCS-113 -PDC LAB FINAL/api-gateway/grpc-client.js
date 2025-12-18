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

const translationClient = new chatProto.TranslationService(
    'localhost:50051',
    grpc.credentials.createInsecure()
);

const audioClient = new chatProto.AudioService(
    'localhost:50052',
    grpc.credentials.createInsecure()
);

module.exports = {
    translationClient,
    audioClient
};
