
import express from "express";
import { Server } from "socket.io";
import { createServer } from "http";
import { ACTIONS } from "./src/Action.js";

const app = express();
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", // Change this if your frontend runs on a different port
        methods: ["GET", "POST"],
    },
});

const userSocketMap = {};
let currentCode = ""; // Store the latest code globally

const getAllConnectedClients = (roomId) => {
    return Array.from(io.sockets.adapter.rooms.get(roomId) || []).map((socketId) => {
        return {
            socketId,
            username: userSocketMap[socketId],
        };
    });
};

io.on("connection", (socket) => {
    console.log("New client connected:", socket.id);

    // Send the latest code to the newly connected user
    socket.emit(ACTIONS.CODE_CHANGE, { code: currentCode });

    socket.on(ACTIONS.JOIN, ({ roomId, username }) => {
        userSocketMap[socket.id] = username;
        socket.join(roomId);

        const clients = getAllConnectedClients(roomId);
        console.log(`User ${username} joined room ${roomId}`);

        // Notify all clients in the room about the new user
        clients.forEach(({ socketId }) => {
            io.to(socketId).emit(ACTIONS.JOINED, { clients, username, socketId: socket.id });
        });

        // Send the latest code to the newly joined user
        socket.emit(ACTIONS.CODE_CHANGE, { code: currentCode });
    });

    // Handle code changes and broadcast to all users in the room
    socket.on(ACTIONS.CODE_CHANGE, ({ roomId, code }) => {
        currentCode = code; // Update the global latest code
        socket.in(roomId).emit(ACTIONS.CODE_CHANGE, { code });
    });

    // Handle user disconnecting
    socket.on("disconnecting", () => {
        const rooms = [...socket.rooms];
        rooms.forEach((roomId) => {
            socket.in(roomId).emit(ACTIONS.DISCONNECTED, {
                socketId: socket.id,
                username: userSocketMap[socket.id],
            });
        });
        delete userSocketMap[socket.id];
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});