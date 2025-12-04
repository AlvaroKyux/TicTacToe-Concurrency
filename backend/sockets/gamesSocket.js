export default function gamesSocket(io) {
  console.log("🎮 gamesSocket cargado");

  global.gameChannels = global.gameChannels || {};

  io.on("connection", (socket) => {
    console.log("🎮 Cliente conectado al canal games");

    // Registrar canal del juego
    socket.on("registerGame", ({ gamertag, gameId }) => {
      if (!gameId || !gamertag) return;

      socket.join(gameId); // Sala individual por partida
      global.gameChannels[gamertag] = socket.id;

      console.log(
        `📌 ${gamertag} se unió a la sala del juego ${gameId}`
      );
    });

    // Movimiento
    socket.on("makeMove", async ({ gameId, index, gamertag }) => {
      try {
        const game = await Game.findOne({ gameId });

        if (!game) return;

        if (game.winner) return;
        if (game.turn !== gamertag) return;
        if (game.board[index]) return;

        // X si jugador 1, O si jugador 2
        const symbol =
          game.playerX === gamertag ? "X" : "O";

        game.board[index] = symbol;

        // Cambiar turno
        game.turn =
          game.turn === game.playerX
            ? game.playerO
            : game.playerX;

        // Revisar ganador
        const wins = [
          [0, 1, 2],
          [3, 4, 5],
          [6, 7, 8],
          [0, 3, 6],
          [1, 4, 7],
          [2, 5, 8],
          [0, 4, 8],
          [2, 4, 6],
        ];

        for (const w of wins) {
          const [a, b, c] = w;
          if (
            game.board[a] &&
            game.board[a] === game.board[b] &&
            game.board[a] === game.board[c]
          ) {
            game.winner = gamertag;
          }
        }

        await game.save();

        // Enviar a ambos
        io.to(gameId).emit("gameUpdated", {
          gameId,
          game,
        });
      } catch (err) {
        console.log("❌ Error makeMove:", err);
      }
    });

    // RENDIRSE
    socket.on("surrender", async ({ gameId, gamertag }) => {
      const game = await Game.findOne({ gameId });
      if (!game) return;

      game.winner =
        gamertag === game.playerX
          ? game.playerO
          : game.playerX;

      await game.save();

      io.to(gameId).emit("gameUpdated", {
        gameId,
        game,
      });
    });
  });
}
