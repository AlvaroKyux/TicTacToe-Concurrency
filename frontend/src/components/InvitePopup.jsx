export default function InvitePopup({ from, onAccept, onReject }) {
  if (!from) return null;

  return (
    <div className="invite-modal">
      <div className="invite-box">
        <p>
          <strong>{from}</strong> te invita a jugar
        </p>
        <div className="invite-actions">
          <button onClick={onAccept}>Aceptar</button>
          <button onClick={onReject}>Rechazar</button>
        </div>
      </div>
    </div>
  );
}
