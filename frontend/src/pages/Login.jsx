// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const navigate = useNavigate();

  const [gamertag, setGamertag] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      await api.post("/api/auth/login", { gamertag, password });
      localStorage.setItem("gamertag", gamertag);
      navigate("/menu");
    } catch (err) {
      alert(err.response?.data?.message || "Error iniciando sesión");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Iniciar Sesión</h1>

        <div className="auth-fields">
          <input
            type="text"
            placeholder="Gamertag"
            value={gamertag}
            onChange={(e) => setGamertag(e.target.value)}
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="btn-primary" onClick={handleLogin}>
          Entrar
        </button>

        <button
          className="btn-secondary"
          onClick={() => navigate("/register")}
        >
          Crear cuenta
        </button>
      </div>
    </div>
  );
}
