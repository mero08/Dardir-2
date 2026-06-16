import { io } from "socket.io-client";

const apiUrl = import.meta.env.VITE_API_URL;
const socketUrl = apiUrl ? apiUrl.replace("/api", "") : undefined;

const socket = io(socketUrl, {
  transports: ["websocket"],
  autoConnect: true,
});

export default socket;
