// backend/models/User.js
import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    gamertag: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    // LISTA DE AMIGOS
    friends: [{ type: String }], // array de gamertags

    // SOLICITUDES RECIBIDAS (gamertags)
    friendRequests: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model("User", UserSchema);
