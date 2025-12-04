export default function presenceSocket(io) {
  console.log("📡 presence.js cargado");

  // Guardamos usuarios conectados: { gamertag: socketId }
  global.onlineUsers = global.onlineUsers || {};

  io.on("connection", (socket) => {
    // Este canal solo maneja presencia
    socket.on("register", ({ gamertag }) => {
      if (!gamertag) return;

      console.log("🟢 Usuario conectado:", gamertag, "→", socket.id);

      // Guardamos el socket del usuario
      global.onlineUsers[gamertag] = socket.id;

      // Enviar lista de estados a este usuario
      const friendsStatus = Object.keys(global.onlineUsers).map((u) => ({
        gamertag: u,
        online: true
      }));

      socket.emit("friendsStatus", friendsStatus);

      // Avisar a todos que este usuario está online
      socket.broadcast.emit("friendStatusChange", {
        friend: gamertag,
        online: true,
      });
    });

    /* === DESCONEXIÓN === */
    socket.on("disconnect", () => {
      let disconnectedUser = null;

      // Buscar qué usuario tenía este socket
      for (const user in global.onlineUsers) {
        if (global.onlineUsers[user] === socket.id) {
          disconnectedUser = user;
          delete global.onlineUsers[user];
          break;
        }
      }

      if (disconnectedUser) {
        console.log("🔴 Usuario desconectado:", disconnectedUser);

        // Avisar a los demás
        socket.broadcast.emit("friendStatusChange", {
          friend: disconnectedUser,
          online: false,
        });
      }
    });
  });
}
