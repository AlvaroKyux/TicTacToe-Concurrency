import express from "express";
const router = express.Router();

router.post("/send", (req, res) => {
  try {
    const { from, to } = req.body;

    if (!from || !to) return res.status(400).json({ ok: false });

    const socketId = global.onlineUsers[to];

    if (!socketId) {
      return res.status(400).json({ message: "El usuario está offline" });
    }

    req.io.to(socketId).emit("inviteReceived", { from });

    return res.json({ ok: true });
  } catch (err) {
    console.log("🔥 Error en /invites/send:", err);
    return res.status(500).json({ message: "Error interno" });
  }
});

export default router;
