import { LlmInference, FilesetResolver } from "@mediapipe/tasks-genai";
import { io } from "socket.io-client";

const MODEL_URL = "/models/gemma2-2b-it-gpu-int8.bin";

const genai = await FilesetResolver.forGenAiTasks(
    "/models/"
);

let llmInference = null;

const socket = io('http://localhost:3003', {
    path: '/api/socket/',
});

socket.on('connect', async () => {
    llmInference = await LlmInference.createFromModelPath(genai, MODEL_URL);
    socket.emit('init_web');
})

socket.on('text_message', async (data) => {
    if (!llmInference) return;
    const response = await llmInference.generateResponse(data);

    socket.emit('message', { response });
});