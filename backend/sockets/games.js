import Game from "../models/Game.js";

export default function gamesSocket(io) {
  global.gameEventChannels = global.gameEventChannels || {};

  io.on("connection", (socket) => {
    console.log("🎮 Cliente conectado al canal games:", socket.id);

    /* =====================================================
       REGISTRAR CANAL DE EVENTOS
    ====================================================== */
    socket.on("registerGameEvents", ({ gamertag }) => {
      global.gameEventChannels[gamertag] = socket.id;
      console.log(`📡 Canal gameEvents registrado para ${gamertag} → ${socket.id}`);
    });

    /* =====================================================
       JUGADA DEL USUARIO
    ====================================================== */
    socket.on("makeMove", async ({ gameId, index, gamertag }) => {
      console.log("🎯 Movimiento recibido:", { gameId, index, gamertag });

      try {
        const game = await Game.findOne({ gameId });
        if (!game) return;

        // No es turno del jugador
        if (game.turn !== gamertag) return;

        // Casilla ocupada
        if (game.board[index]) return;

        /* =====================================================
           🚀 USAR EMOJIS EN VEZ DE 'X' y 'O'
        ====================================================== */
        const mark = game.playerX === gamertag ? "❌" : "⭕";
        game.board[index] = mark;

        /* =====================================================
           DETECTAR GANADOR
        ====================================================== */
        const wins = [
          [0,1,2], [3,4,5], [6,7,8],
          [0,3,6], [1,4,7], [2,5,8],
          [0,4,8], [2,4,6],
        ];

        let winner = null;

        for (const [a, b, c] of wins) {
          if (
            game.board[a] &&
            game.board[a] === game.board[b] &&
            game.board[b] === game.board[c]
          ) {
            winner = gamertag;
          }
        }

        /* =====================================================
           DETECTAR EMPATE
        ====================================================== */
        let isDraw = false;

        if (!winner && game.board.every((c) => c !== "")) {
          isDraw = true;
        }

        game.winner = winner ? winner : isDraw ? "DRAW" : null;

        // Cambiar turno solo si no terminó
        if (!game.winner) {
          game.turn = game.turn === game.playerX ? game.playerO : game.playerX;
        }

        await game.save();

        /* =====================================================
           ENVIAR ACTUALIZACIÓN A AMBOS
        ====================================================== */
        const payload = {
          gameId,
          game: {
            board: game.board,
            turn: game.turn,
            winner: game.winner,
            playerX: game.playerX,
            playerO: game.playerO,
          },
        };

        const gX = global.gameEventChannels[game.playerX];
        const gO = global.gameEventChannels[game.playerO];

        if (gX) io.to(gX).emit("gameUpdated", payload);
        if (gO) io.to(gO).emit("gameUpdated", payload);

        console.log("📤 gameUpdated enviado:", payload);

      } catch (e) {
        console.log("❌ Error en makeMove:", e);
      }
    });

    /* =====================================================
       RENDIRSE (INSTANTÁNEO)
    ====================================================== */
    socket.on("resign", async ({ gameId, gamertag }) => {
      try {
        const game = await Game.findOne({ gameId });
        if (!game) return;

        const opponent =
          game.playerX === gamertag ? game.playerO : game.playerX;

        console.log(`🏳️ ${gamertag} se rindió. Gana ${opponent}`);

        game.winner = opponent;
        await game.save();

        const payload = {
          gameId,
          game: {
            ...game.toObject(),
            board: game.board,
          },
        };

        const gX = global.gameEventChannels[game.playerX];
        const gO = global.gameEventChannels[game.playerO];

        if (gX) io.to(gX).emit("gameUpdated", payload);
        if (gO) io.to(gO).emit("gameUpdated", payload);

      } catch (err) {
        console.error("❌ Error en resign:", err);
      }
    });

    /* =====================================================
       DESCONEXIÓN
    ====================================================== */
    socket.on("disconnect", () => {
      for (const u in global.gameEventChannels) {
        if (global.gameEventChannels[u] === socket.id) {
          delete global.gameEventChannels[u];
        }
      }
    });
  });
}
