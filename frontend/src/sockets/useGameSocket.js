import { useEffect } from "react";
import { io } from "socket.io-client";
import { BACKEND_URL } from "../api";

let socketGame = null;

export default function useGameSocket(gameId, gamertag, handlers) {
  useEffect(() => {
    if (!gameId || !gamertag) return;

    if (!socketGame) {
      socketGame = io(BACKEND_URL, { transports: ["websocket"] });
      window.socketGame = socketGame;
    }

    socketGame.on("connect", () => {
      socketGame.emit("registerGameEvents", { gamertag });
    });

    socketGame.on("gameUpdated", (data) => {
      handlers.onUpdate?.(data);
    });

    return () => {};
  }, [gameId, gamertag]);
}
