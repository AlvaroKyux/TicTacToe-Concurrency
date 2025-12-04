import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Register() {
  const [gamertag, setGamertag] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirm) {
      setMsg("Las contraseñas no coinciden");
      return;
    }

    try {
      await api.post("/api/auth/register", {
        gamertag,
        password,
      });

      alert("Registro exitoso");
      navigate("/");
    } catch (err) {
      setMsg(err.response?.data?.message || "Error al registrarse");
    }
  };

  return (
    <div className="auth-card">
      <h1>REGISTRARSE</h1>

      <form onSubmit={handleRegister} className="auth-form">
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

        <input
          type="password"
          placeholder="Confirmar Contraseña"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />

        <button className="btn-primary">Crear cuenta</button>
      </form>

      {msg && <p className="auth-msg">{msg}</p>}

      <button className="btn-secondary" onClick={() => navigate("/")}>
        Volver
      </button>
    </div>
  );
}
