import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { BACKEND_URL } from "../api";
import Header from "../components/Header";
import { io } from "socket.io-client";
import useInviteSocket from "../sockets/useInviteSocket";
import useGameEventsSocket from "../sockets/useGameEventsSocket";
import InviteModal from "../components/InviteModal";

export default function Menu() {
  const navigate = useNavigate();
  const gamertag = localStorage.getItem("gamertag");

  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [games, setGames] = useState([]);
  const [newFriend, setNewFriend] = useState("");
  const [invites, setInvites] = useState([]);
  const [activeInvite, setActiveInvite] = useState(null);

  /* =============================================================
     SOCKET DE PRESENCIA (online/offline)
  ============================================================= */
  useEffect(() => {
    if (!gamertag) return;

    const socket = io(BACKEND_URL, { transports: ["websocket"] });

    socket.on("connect", () => {
      socket.emit("register", { gamertag });
    });

    socket.on("friendsStatus", (list) => {
      setFriends((prev) =>
        prev.map((f) => {
          const updated = list.find((u) => u.gamertag === f.gamertag);
          return updated ? { ...f, online: updated.online } : f;
        })
      );
    });

    socket.on("friendStatusChange", ({ friend, online }) => {
      setFriends((prev) =>
        prev.map((f) =>
          f.gamertag === friend ? { ...f, online } : f
        )
      );
    });

    window.socketPresence = socket;

    return () => socket.disconnect();
  }, [gamertag]);

  /* =============================================================
     SOCKET DE INVITACIONES
  ============================================================= */
  useInviteSocket(gamertag, (from) => {
    setInvites((prev) => [...prev, from]);
    setActiveInvite(from);
  });

  /* =============================================================
     SOCKET DE EVENTOS DE PARTIDAS (VER JUEGOS ACTIVOS)
  ============================================================= */
  useGameEventsSocket(gamertag, {
    onGameCreated: ({ gameId, opponent }) => {
      setGames((prev) => [
        ...prev,
        {
          gameId,
          opponent,
          winner: null,
          isYourTurn: false,
        },
      ]);
    },
    onGameEnded: ({ gameId }) => {
      setGames((prev) => prev.filter((g) => g.gameId !== gameId));
    },
  });

  /* =============================================================
     CARGA INICIAL (amigos, solicitudes, juegos)
  ============================================================= */
  const loadData = async () => {
    const resFriends = await api.get("/api/friends/me", {
      params: { gamertag },
    });

    setFriends(resFriends.data.friends || []);
    setRequests(resFriends.data.requests || []);

    const resGames = await api.get("/api/games/list", {
      params: { gamertag },
    });

    setGames(resGames.data.games || []);
  };

  useEffect(() => {
    if (!gamertag) navigate("/");
    loadData();
  }, []);

  /* =============================================================
     ENVIAR SOLICITUD DE AMISTAD
  ============================================================= */
  const sendFriendRequest = async () => {
    if (!newFriend.trim()) return;

    try {
      await api.post("/api/friends/request", {
        from: gamertag,
        to: newFriend.trim(),
      });

      alert("Solicitud enviada");
      setNewFriend("");
    } catch {
      alert("No se pudo enviar la solicitud");
    }
  };

  /* =============================================================
     ACEPTAR SOLICITUD DE AMISTAD
  ============================================================= */
  const acceptRequest = async (fromGamertag) => {
    await api.post("/api/friends/accept", {
      myGamertag: gamertag,
      fromGamertag,
    });

    loadData();
  };

  /* =============================================================
     INVITAR A JUGAR
  ============================================================= */
  const inviteToGame = (friend) => {
    window.socketInvites?.emit("sendInvite", { from: gamertag, to: friend });
  };

  /* =============================================================
     ACEPTAR INVITACIÓN DE PARTIDA
  ============================================================= */
  const acceptInvite = async (from) => {
    const res = await api.post("/api/games/create", {
      player1: from,
      player2: gamertag,
    });

    setInvites((prev) => prev.filter((i) => i !== from));
    setActiveInvite(null);
  };

  const rejectInvite = (from) => {
    setInvites((prev) => prev.filter((i) => i !== from));
    setActiveInvite(null);
  };

  /* =============================================================
     LOGOUT
  ============================================================= */
  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="menu-container">
      <Header gamertag={gamertag} onLogout={logout} />

      <div className="menu-content">
        {/* ===========================
            IZQUIERDA: PARTIDAS ACTIVAS
        ============================ */}
        <div className="menu-left">
          <h2>GAMES</h2>

          <div className="game-list">
            {games.length === 0 ? (
              <p>No hay partidas activas</p>
            ) : (
              games.map((g) => (
                <div
                  key={g.gameId}
                  className="game-preview"
                  onClick={() => navigate(`/game?id=${g.gameId}`)}
                >
                  <p>VS {g.opponent}</p>
                  <p>
                    {g.winner
                      ? g.winner === gamertag
                        ? "Ganaste 🎉"
                        : "Perdiste ❌"
                      : g.isYourTurn
                      ? "Tu turno"
                      : "Turno rival…"}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ===========================
            DERECHA: AMIGOS + BUSCAR + SOLICITUDES
        ============================ */}
        <div className="menu-right">
          <h2>AMIGOS</h2>

          {/* === BUSCAR AMIGOS === */}
          <div className="add-friend">
            <input
              value={newFriend}
              onChange={(e) => setNewFriend(e.target.value)}
              placeholder="Buscar amigo..."
            />
            <button onClick={sendFriendRequest}>Agregar</button>
          </div>

          {/* === SOLICITUDES === */}
          <h3>Solicitudes</h3>
          {requests.length === 0 ? (
            <p className="gray">No tienes solicitudes</p>
          ) : (
            requests.map((r) => (
              <div key={r} className="request-row">
                <span>{r}</span>
                <button onClick={() => acceptRequest(r)}>Aceptar</button>
              </div>
            ))
          )}

          {/* === AMIGOS === */}
          <h3>Lista de amigos</h3>
          {friends.length === 0 ? (
            <p className="gray">Aún no tienes amigos</p>
          ) : (
            friends.map((f) => (
              <div className="friend-row" key={f.gamertag}>
                <span>{f.gamertag}</span>
                <span className={f.online ? "green" : "gray"}>
                  {f.online ? "ONLINE" : "OFFLINE"}
                </span>

                {f.online && (
                  <button
                    className="invite-btn"
                    onClick={() => inviteToGame(f.gamertag)}
                  >
                    Invitar
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* === MODAL DE INVITACIÓN === */}
      <InviteModal
        from={activeInvite}
        onAccept={() => activeInvite && acceptInvite(activeInvite)}
        onReject={() => activeInvite && rejectInvite(activeInvite)}
      />
    </div>
  );
}
