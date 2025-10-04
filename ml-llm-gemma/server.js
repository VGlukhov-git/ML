const express = require("express");
const path = require("path");
const compression = require("compression");
const cors = require('cors');

// automatically pick platform
const say = require('say')
const PATH = "/res/";
const PORT = 3003;

const modelHostApp = express();
const server = require("http").createServer(modelHostApp);
let webSocketId = null;
modelHostApp.use(compression());
modelHostApp.use(
    "/models/",
    cors({ origin: '*' }),
    express.static(path.join(__dirname, PATH))
);

modelHostApp.use(
    "/",
    cors({ origin: '*' }),
    express.static(path.join(__dirname, "src/"))
);
server.listen(PORT);

const { Server } = require("socket.io");

const io = new Server(server, {
    cors: {
        origin: true,
        methods: ["GET", "POST"],
        transports: ["polling", "websocket"],
    },
    allowEIO3: true,
    path: "/api/socket/",
});

io.on("connection", (socket) => {
    console.log("connect");

    socket.on("init_web", (message) => {
        webSocketId = socket.id;
    });
    socket.on("message", (message) => {
        console.log("\x1b[32m%s\x1b[0m", 'message_from_web', message.response);
        say.stop();
        say.speak(message.response);
    });
});

const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.on("line", (input) => {
    if (input.trim().toLowerCase() === "exit") {
        console.log("Exiting...");
        rl.close();
        return;
    }
    if (webSocketId) {
        io.to(webSocketId).emit("text_message", input);
        console.log();
    }
    else {
        console.log("No connection");
    }
});

rl.on("close", () => {
    console.log("Goodbye!");
    say.stop();
    process.exit(0);
});

