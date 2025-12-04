import { useEffect } from "react";
import { io } from "socket.io-client";
import { BACKEND_URL } from "../api";

export default function useInviteSocket(gamertag, onInviteReceived) {
  useEffect(() => {
    if (!gamertag) return;

    // 🔥 evitar sockets duplicados
    if (!window.socketInvites) {
      window.socketInvites = io(BACKEND_URL, {
        transports: ["websocket"],
      });
    }

    const socket = window.socketInvites;

    socket.on("connect", () => {
      socket.emit("registerInviteChannel", { gamertag });
    });

    socket.on("inviteReceived", ({ from }) => {
      console.log("📨 INVITACIÓN RECIBIDA FRONT:", from);
      onInviteReceived(from);
    });

    socket.on("gameCreated", ({ gameId }) => {
      console.log("🎮 gameCreated recibido:", gameId);

      // 🔥 navegar AUTOMÁTICO para el que envía
      window.location.href = `/game?id=${gameId}`;
    });

    return () => {};
  }, [gamertag]);
}
