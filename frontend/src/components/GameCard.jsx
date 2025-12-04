import MiniBoard from "./MiniBoard";

export default function GameCard({ game, onClick }) {
  return (
    <div className="game-card" onClick={onClick}>
      <div className="game-header-card">
        <span>{game.opponentGamertag}</span>
        <span className={game.isYourTurn ? "badge-turn" : "badge-wait"}>
          {game.isYourTurn ? "tu turno" : "esperando"}
        </span>
      </div>
      <MiniBoard />
    </div>
  );
}
