// src/components/FriendList.jsx
export default function FriendList({ friends, onInvite }) {
  if (!friends || friends.length === 0) {
    return <p>No tienes amigos agregados todavía.</p>;
  }

  return (
    <div className="friends-list">
      {friends.map((f) => (
        <div className="friend-row" key={f.gamertag}>
          <div>
            <strong>{f.gamertag}</strong>
            <span className="friend-status">
              {f.online ? "ONLINE" : "OFFLINE"}
            </span>
          </div>

          {f.online && (
            <button onClick={() => onInvite(f.gamertag)}>Invitar</button>
          )}
        </div>
      ))}
    </div>
  );
}
