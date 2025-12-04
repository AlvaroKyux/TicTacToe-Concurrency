import express from "express";
import crypto from "crypto";
import Game from "../models/Game.js";

const router = express.Router();

/* ============================================================
   CREAR PARTIDA
============================================================ */
router.post("/create", async (req, res) => {
  try {
    const { player1, player2 } = req.body;

    const gameId = crypto.randomUUID();

    const game = await Game.create({
      gameId,
      playerX: player1,
      playerO: player2,
      turn: player1,
      board: ["","","","","","","","",""],
      winner: null
    });

    console.log("🎮 Partida creada:", gameId);

    const s1 = global.gameEventChannels?.[player1];
    const s2 = global.gameEventChannels?.[player2];

    // 🔥 enviar notificación a ambos
    if (s1)
      req.io.to(s1).emit("gameCreated", {
        gameId,
        opponent: player2
      });

    if (s2)
      req.io.to(s2).emit("gameCreated", {
        gameId,
        opponent: player1
      });

    res.json({ ok: true, gameId });

  } catch (err) {
    console.error("❌ ERROR:", err);
    res.status(500).json({ message: "Error creando partida" });
  }
});

/* ============================================================
   CARGAR PARTIDA
============================================================ */
router.get("/get", async (req, res) => {
  try {
    const { gameId, gamertag } = req.query;

    if (!gameId || !gamertag)
      return res.status(400).json({ message: "Faltan datos" });

    const game = await Game.findOne({ gameId }).lean();

    if (!game)
      return res.status(404).json({ message: "No existe partida" });

    const opponent =
      game.playerX === gamertag ? game.playerO : game.playerX;

    return res.json({
      gameId,
      board: game.board,
      turn: game.turn,
      winner: game.winner,
      playerX: game.playerX,
      playerO: game.playerO,
      opponent
    });

  } catch (err) {
    console.error("❌ ERROR /api/games/get:", err);
    res.status(500).json({ message: "Error interno" });
  }
});

/* ============================================================
   LISTAR PARTIDAS DEL JUGADOR
============================================================ */
router.get("/list", async (req, res) => {
  try {
    const { gamertag } = req.query;

    if (!gamertag)
      return res.status(400).json({ message: "Falta gamertag" });

    const games = await Game.find({
      $or: [{ playerX: gamertag }, { playerO: gamertag }]
    }).lean();

    const formatted = games.map(g => ({
      gameId: g.gameId,
      opponent: g.playerX === gamertag ? g.playerO : g.playerX,
      isYourTurn: g.turn === gamertag,
      winner: g.winner
    }));

    res.json({ games: formatted });

  } catch (err) {
    console.error("❌ ERROR /api/games/list:", err);
    res.status(500).json({ message: "Error interno" });
  }
});

export default router;
