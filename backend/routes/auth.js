// backend/routes/auth.js
import express from "express";
import User from "../models/User.js";

const router = express.Router();

/* REGISTRO */
router.post("/register", async (req, res) => {
  try {
    const { gamertag, password } = req.body;

    const exists = await User.findOne({ gamertag });
    if (exists)
      return res.status(400).json({ message: "Gamertag ya existe" });

    await User.create({ gamertag, password });

    res.json({ message: "Usuario registrado" });
  } catch (err) {
    res.status(500).json({ message: "Error al registrar" });
  }
});

/* LOGIN */
router.post("/login", async (req, res) => {
  try {
    const { gamertag, password } = req.body;

    const user = await User.findOne({ gamertag });
    if (!user) return res.status(404).json({ message: "Usuario no existe" });

    if (user.password !== password)
      return res.status(400).json({ message: "Contraseña incorrecta" });

    res.json({ message: "Login correcto" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error al iniciar sesión" });
  }
});

export default router;
