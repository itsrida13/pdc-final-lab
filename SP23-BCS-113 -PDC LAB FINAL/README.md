# Distributed Chat System (PDC Lab Exam)

This project implements a distributed chat system using a Microservices Architecture.

## Components
1. **Client**: React (Vite) Frontend.
2. **API Gateway**: Node.js Express REST API.
3. **Translation Service**: gRPC Node.js Service.
4. **Audio Service**: gRPC Node.js Service.

## Prerequisites
- Node.js (v16 or higher)
- npm

## How to Run

You need to run each component in a separate terminal.

### 1. Start Translation Service
```bash
cd translation-service
npm install
node index.js
```
*Listens on port 50051*

### 2. Start Audio Service
```bash
cd audio-service
npm install
node index.js
```
*Listens on port 50052*

### 3. Start API Gateway
```bash
cd api-gateway
npm install
node index.js
```
*Listens on port 3000*

### 4. Start Client Application
```bash
cd client
npm install
npm run dev
```
*Opens in browser at http://localhost:5173*

## Usage
1. Open the Client URL.
2. Enter a message or record audio.
3. Select a target language.
4. Click Send.
5. The system will route the request via the Gateway -> gRPC Service -> Gateway -> Client.

## Troubleshooting
- If `npm install` fails, try `npm install --force`.
- Ensure ports 3000, 50051, 50052, and 5173 are free.
