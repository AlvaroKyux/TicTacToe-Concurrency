// backend/routes/friends.js
import express from "express";
import User from "../models/User.js";

const router = express.Router();

/* ============================================================
   GET /api/friends/me
   Obtiene:
   - amigos
   - solicitudes recibidas
   - estado online/offline
   - futuras partidas (games[])
   ============================================================ */
router.get("/me", async (req, res) => {
  try {
    const { gamertag } = req.query;

    if (!gamertag) return res.status(400).json({ message: "Falta gamertag" });

    const user = await User.findOne({ gamertag }).lean();
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    // Lista de amigos en formato { gamertag, online }
    const friendsFormatted = user.friends.map((friend) => ({
      gamertag: friend,
      online: global.onlineUsers?.[friend] ? true : false,
    }));

    return res.json({
      gamertag: user.gamertag,
      friends: friendsFormatted,
      requests: user.friendRequests || [],
      games: [], // más adelante puedes agregar historial aquí
    });

  } catch (err) {
    console.error("🔥 ERROR en GET /api/friends/me:", err);
    return res.status(500).json({ message: "Error interno" });
  }
});

/* ============================================================
   POST /api/friends/request
   Envía solicitud de amistad
   Body:
   {
     "from": "sirkyux100",
     "to": "kahlid"
   }
   ============================================================ */
router.post("/request", async (req, res) => {
  try {
    const { from, to } = req.body;

    if (!from || !to)
      return res.status(400).json({ message: "Faltan datos" });

    if (from === to)
      return res.status(400).json({ message: "No puedes agregarte a ti mismo" });

    const userTo = await User.findOne({ gamertag: to });
    if (!userTo)
      return res.status(404).json({ message: "Usuario destino no encontrado" });

    // Evitar duplicados
    if (userTo.friendRequests.includes(from))
      return res.status(400).json({ message: "Solicitud ya enviada" });

    if (userTo.friends.includes(from))
      return res.status(400).json({ message: "Ya son amigos" });

    userTo.friendRequests.push(from);
    await userTo.save();

    return res.json({ message: "Solicitud enviada correctamente" });

  } catch (err) {
    console.error("🔥 ERROR en POST /api/friends/request:", err);
    return res.status(500).json({ message: "Error interno" });
  }
});

/* ============================================================
   POST /api/friends/accept
   Acepta solicitud de amistad
   Body:
   {
     "myGamertag": "sirkyux100",
     "fromGamertag": "kahlid"
   }
   ============================================================ */
router.post("/accept", async (req, res) => {
  try {
    const { myGamertag, fromGamertag } = req.body;

    if (!myGamertag || !fromGamertag)
      return res.status(400).json({ message: "Faltan datos" });

    const me = await User.findOne({ gamertag: myGamertag });
    const from = await User.findOne({ gamertag: fromGamertag });

    if (!me || !from)
      return res.status(404).json({ message: "Usuario no encontrado" });

    // Eliminar solicitud
    me.friendRequests = me.friendRequests.filter((fr) => fr !== fromGamertag);

    // Agregar amistad mutua
    if (!me.friends.includes(fromGamertag))
      me.friends.push(fromGamertag);

    if (!from.friends.includes(myGamertag))
      from.friends.push(myGamertag);

    await me.save();
    await from.save();

    return res.json({ message: "Solicitud aceptada, ahora son amigos" });

  } catch (err) {
    console.error("🔥 ERROR en POST /api/friends/accept:", err);
    return res.status(500).json({ message: "Error interno" });
  }
});

export default router;
