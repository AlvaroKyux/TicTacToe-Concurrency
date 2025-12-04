// src/components/Header.jsx
import "./Header.css";

export default function Header({ gamertag, onLogout }) {
  return (
    <div className="header-bar">
      <div className="header-left">
        <h2>Tic Tac Toe</h2>
      </div>

      <div className="header-right">
        <span className="header-user">{gamertag}</span>
        <button className="logout-btn" onClick={onLogout}>
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
