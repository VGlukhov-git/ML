const axios = require("axios");


//const devicesListIds = ['lamp 1', 'lamp 2', 'lamp 3', 'lamp 4', 'lamp 5', 'lamp 6', 'lamp 7', 'lamp 8', 'lamp 9', 'lamp 10'];
const devicesListIds = ['lamp hall', 'lamp kitchen', 'lamp living room', 'lamp bedroom', 'lamp bathroom', 'lamp garage', 'lamp office', 'lamp garden', 'lamp balcony', 'lamp attic'];
const getProperties = () => devicesListIds.reduce((acc, id) => {
    acc[id] = {
        type: "string",
        enum: ["ON", "OFF"],
        default: "OFF"
    };

    return acc;
}, {});

let lastStatus = '{}';
let messages = [];

async function chatWithOllama(message) {
    try {
        console.log("User Message:", message, lastStatus);
        messages.push({ role: "user", content: message });
        const response = await axios.post("http://localhost:11434/api/generate", {
            model: "gemma3:4b",
            //content: message,
            messages,
            prompt: `Change the status of lamps in this JSON: ${lastStatus}, by next user message: `+ message,
            stream: false,
            format: {
                type: "object",
                properties: { ...getProperties() },
                required: devicesListIds
            },
        });
        lastStatus = response.data.response;
        messages.push({ role: "assistant", content: response.data.response });
        console.log("Ollama Response:", JSON.parse(response.data.response));
    } catch (error) {
        console.error("Error:", error.response ? error.response.data : error.message);
    }
}

process.stdin.setEncoding("utf8");
process.stdin.on("data", async function (input) {
    await chatWithOllama(input);
});
// Example Usage
const test = async () => {
    await chatWithOllama("Return me all the lamps in odd mode");
    await chatWithOllama("Turn all lamps off");
    await chatWithOllama("Turn on the lamp number 10");
}

// test()