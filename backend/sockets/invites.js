export default function invitesSocket(io) {
  console.log("📥 invites.js cargado correctamente");

  io.on("connection", (socket) => {
    console.log("📨 Cliente conectado (canal invites)");

    /* =====================================================
       Registrar canal de invitaciones
    ===================================================== */
    socket.on("registerInviteChannel", ({ gamertag }) => {
      if (!gamertag) return;

      global.inviteChannels[gamertag] = socket.id;

      console.log("📡 REGISTER INVITE CHANNEL →", {
        gamertag,
        socket: socket.id,
        onlineUsers: global.onlineUsers,
        inviteChannels: global.inviteChannels
      });
    });

    /* =====================================================
       Enviar invitación
    ===================================================== */
    socket.on("sendInvite", ({ from, to }) => {
      console.log("📨 inviteSend recibido:", { from, to });

      const targetSocket = global.inviteChannels[to];

      if (!targetSocket) {
        console.log("❌ Usuario NO tiene canal de invitaciones abierto");
        return;
      }

      console.log(`✅ Invitación enviada de ${from} a ${to}`);

      io.to(targetSocket).emit("inviteReceived", { from });
    });

    /* =====================================================
       Desconexión
    ===================================================== */
    socket.on("disconnect", () => {
      for (const user in global.inviteChannels) {
        if (global.inviteChannels[user] === socket.id) {
          delete global.inviteChannels[user];
          console.log(`🔌 Canal de invitaciones cerrado para ${user}`);
        }
      }
    });
  });
}
