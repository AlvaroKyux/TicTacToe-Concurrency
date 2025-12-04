import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";

dotenv.config();

/* ===== ROUTES ===== */
import authRoutes from "./routes/auth.js";
import friendsRoutes from "./routes/friends.js";
import gameRoutes from "./routes/games.js";
import invitesRoutes from "./routes/invites.js";

/* ==== SOCKETS ==== */
import presenceSocket from "./sockets/presence.js";
import invitesSocket from "./sockets/invites.js";
import gamesSocket from "./sockets/games.js";

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

/* ===== MONGO ===== */
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("🟢 Conectado a MongoDB"))
  .catch(e => console.log("🔴 Error MongoDB:", e.message));

/* ==== SERVIDOR HTTP + SOCKET.IO ==== */
const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: { origin: "*" }
});

/* ========================================================
   🔥 MUY IMPORTANTE: inyectar io a todas las rutas
======================================================== */
app.use((req, res, next) => {
  req.io = io;
  next();
});

/* ========================================================
   🔥 VARIABLES GLOBALES PARA SOCKETS
======================================================== */
global.onlineUsers = {};       // presencia
global.inviteChannels = {};    // invitaciones

/* ===== API ===== */
app.use("/api/auth", authRoutes);
app.use("/api/friends", friendsRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/invites", invitesRoutes);

/* ========================================================
   🔥 SOCKET: conexión básica global
======================================================== */
io.on("connection", (socket) => {
  console.log("🔌 Cliente conectado (socket global)");
});

/* ========================================================
   🔥 SOCKETS ESPECIALIZADOS (orden correcto)
======================================================== */
presenceSocket(io);
invitesSocket(io);
gamesSocket(io);

/* ===== INICIAR SERVIDOR ===== */
const PORT = process.env.PORT || 4000;

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Servidor listo en http://localhost:${PORT}`);
});
