import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api";
import useGameSocket from "../sockets/useGameSocket";

export default function Game() {
  const [params] = useSearchParams();
  const gameId = params.get("id");
  const navigate = useNavigate();

  const gamertag = localStorage.getItem("gamertag");

  const [game, setGame] = useState(null);
  const [error, setError] = useState(false);

  /* ============================================================
     Cargar partida
  ============================================================ */
  useEffect(() => {
    const loadGame = async () => {
      try {
        const res = await api.get("/api/games/get", {
          params: { gameId, gamertag },
        });
        setGame(res.data);
      } catch (err) {
        setError(true);
      }
    };

    loadGame();
  }, [gameId, gamertag]);

  /* ============================================================
     Socket eventos
  ============================================================ */
  useGameSocket(gameId, gamertag, {
    onUpdate: (data) => {
      if (!data?.game) return;

      setGame({
        ...data.game,
        opponent:
          data.game.playerX === gamertag
            ? data.game.playerO
            : data.game.playerX,
      });
    },
  });

  /* ============================================================
     Jugada
  ============================================================ */
  const handleMove = (i) => {
    if (!game) return;
    if (game.winner) return;
    if (game.turn !== gamertag) return;
    if (game.board[i]) return;

    window.socketGame.emit("makeMove", {
      gameId,
      index: i,
      gamertag,
    });
  };

  /* ============================================================
     Rendirse — instantáneo
  ============================================================ */
  const handleSurrender = () => {
    if (game?.winner) return; // si ya terminó, no hace nada

    window.socketGame.emit("surrender", { gameId, gamertag });
  };

  /* ============================================================
     UI
  ============================================================ */
  if (error) return <h1>No se pudo cargar la partida</h1>;
  if (!game) return <h1>Cargando partida…</h1>;

  return (
    <div className="game-container">
      <h1>VS {game.opponent}</h1>

      <h2 className="status">
        {game.winner === "draw"
          ? "Empate 🤝"
          : game.winner
          ? game.winner === gamertag
            ? "Ganaste 🎉"
            : "Perdiste ❌"
          : game.turn === gamertag
          ? "Tu turno"
          : "Turno rival…"}
      </h2>

      <div className="board">
        {game.board.map((c, i) => (
          <button
            key={i}
            className="cell"
            disabled={!!game.winner}
            onClick={() => handleMove(i)}
          >
            {c}
          </button>
        ))}
      </div>

      <button className="btn-back" onClick={() => navigate("/menu")}>
        Volver
      </button>

      <button 
        className="btn resign"
        onClick={() => {
          if (!window.socketGame) return;
          window.socketGame.emit("resign", { gameId, gamertag });
        }}
      >
        Rendirse 👎
      </button>

    </div>
  );
}
