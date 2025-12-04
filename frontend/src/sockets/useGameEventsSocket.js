// src/sockets/useGameEventsSocket.js
import { useEffect } from "react";
import { io } from "socket.io-client";
import { BACKEND_URL } from "../api";

let socketGameEvents = null;

export default function useGameEventsSocket(gamertag, handlers = {}) {
  useEffect(() => {
    if (!gamertag) return;

    if (!socketGameEvents) {
      socketGameEvents = io(BACKEND_URL, {
        transports: ["websocket"]
      });
    }

    socketGameEvents.on("connect", () => {
      socketGameEvents.emit("registerGameEvents", { gamertag });
    });

    // 🔥 Evento que el creador NO estaba recibiendo
    socketGameEvents.on("gameCreated", (payload) => {
      console.log("🎮 EVENTO gameCreated recibido:", payload);
      handlers.onGameCreated?.(payload);
    });

    socketGameEvents.on("gameEnded", (data) => {
      handlers.onGameEnded?.(data);
    });

    return () => {};
  }, [gamertag]);
}
