import { useEffect } from "react";
import { io } from "socket.io-client";
import { BACKEND_URL } from "../api";

let socketPresence = null;

export default function usePresenceSocket(gamertag, onStatusChange) {
  useEffect(() => {
    if (!gamertag) return;

    if (!socketPresence) {
      socketPresence = io(BACKEND_URL, {
        transports: ["websocket"],
      });
    }

    socketPresence.on("connect", () => {
      socketPresence.emit("registerPresence", { gamertag });
    });

    socketPresence.on("friendStatusChange", ({ friend, online }) => {
      onStatusChange({ friend, online });
    });

    return () => {};
  }, [gamertag]);
}
