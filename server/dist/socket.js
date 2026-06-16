"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSocketServer = initSocketServer;
exports.emitOrderCreated = emitOrderCreated;
exports.emitOrderUpdated = emitOrderUpdated;
const socket_io_1 = require("socket.io");
let io;
function initSocketServer(server) {
    io = new socket_io_1.Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
        },
    });
    io.on("connection", (socket) => {
        socket.on("joinRoom", (room) => {
            socket.join(room);
        });
        socket.on("disconnect", () => {
            // socket disconnected
        });
    });
}
function emitOrderCreated(order) {
    io?.emit("orderCreated", order);
}
function emitOrderUpdated(order) {
    io?.emit("orderUpdated", order);
}
