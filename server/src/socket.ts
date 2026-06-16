import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";

let io: Server;

export function initSocketServer(server: HttpServer) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket: Socket) => {
    socket.on("joinRoom", (room: string) => {
      socket.join(room);
    });

    socket.on("disconnect", () => {
      // socket disconnected
    });
  });
}

export function emitOrderCreated(order: unknown) {
  io?.emit("orderCreated", order);
}

export function emitOrderUpdated(order: unknown) {
  io?.emit("orderUpdated", order);
}
