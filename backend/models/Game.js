import mongoose from "mongoose";

const GameSchema = new mongoose.Schema({
  gameId: { type: String, required: true },
  playerX: { type: String, required: true },
  playerO: { type: String, required: true },
  board: { type: [String], default: ["", "", "", "", "", "", "", "", ""] },
  turn: { type: String, required: true }, // gamertag del que tiene turno
  winner: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Game", GameSchema);
