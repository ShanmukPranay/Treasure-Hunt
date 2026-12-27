import { useNavigate } from "react-router-dom";
import { useGame } from "../context/GameContext";

export default function Topbar() {
  const { game, session, leave } = useGame();
  const navigate = useNavigate();

  function copyCode() {
    navigator.clipboard.writeText(game.roomCode || "");
    window.showToast?.("Room code copied!", "success");
  }

  async function handleLeave() {
    if (!window.confirm("Leave the game?")) return;
    await leave();
    navigate("/");
  }

  return (
    <header className="topbar">
      <div className="brand-mini">
        <span>🏴‍☠️</span>
        <h2>TREASURE HUNT</h2>
      </div>
      <div className="topbar-right">
        <div className="room-pill">{game.roomCode || "HUNT-XXXX"}</div>
        <button className="icon-btn" onClick={copyCode} title="Copy code">📋</button>
        {session?.myRole && <div className="role-badge">🎭 {session.myRole}</div>}
        <div className="role-badge">{game.isHost ? "👑 HOST" : "👤 PLAYER"}</div>
        <button className="icon-btn" onClick={() => navigate("/admin/users")} title="Admin Users">👑</button>
        <button className="icon-btn" onClick={handleLeave} title="Leave">🚪</button>
      </div>
    </header>
  );
}