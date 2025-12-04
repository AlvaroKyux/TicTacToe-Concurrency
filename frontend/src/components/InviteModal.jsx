// src/components/InviteModal.jsx
export default function InviteModal({ from, onAccept, onReject }) {
  if (!from) return null;

  return (
    <div className="invite-overlay">
      <div className="invite-modal">
        <h3>🎮 Nueva invitación</h3>
        <p><strong>{from}</strong> te invita a jugar una partida.</p>

        <div className="invite-actions">
          <button className="invite-accept" onClick={onAccept}>
            Aceptar
          </button>
          <button className="invite-reject" onClick={onReject}>
            Rechazar
          </button>
        </div>
      </div>
    </div>
  );
}
