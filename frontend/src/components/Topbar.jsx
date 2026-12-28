import { useNavigate } from "react-router-dom";
import { useGame } from "../context/GameContext";
import { confirmDialog } from "../lib/confirm";

const ADMIN_EMAIL = "shanmukharaveeti77@gmail.com";

export default function Topbar() {
  const { game, session, leave } = useGame();
  const navigate = useNavigate();

  // Get current user email from Supabase session (stored in localStorage by supabase-js)
  const isAdmin = (() => {
    try {
      const keys = Object.keys(localStorage).filter((k) => k.startsWith("sb-") && k.endsWith("-auth-token"));
      for (const k of keys) {
        const raw = JSON.parse(localStorage.getItem(k) || "null");
        const email = raw?.user?.email || "";
        if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) return true;
      }
    } catch {}
    return false;
  })();

  function copyCode() {
    navigator.clipboard.writeText(game.roomCode || "");
    window.showToast?.("Room code copied!", "success");
  }

  async function handleLeave() {
    const ok = await confirmDialog({
      title: "Leave the game?",
      message: "You will disconnect from the room. The host can still continue.",
      confirmLabel: "Leave",
      cancelLabel: "Stay"
    });
    if (!ok) return;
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

        {/* Admin icon only visible to shanmukharaveeti77@gmail.com */}
        {isAdmin && (
          <button
            className="icon-btn"
            onClick={() => navigate("/admin/users")}
            title="Admin Users"
          >
            👑
          </button>
        )}

        <button className="icon-btn" onClick={handleLeave} title="Leave">🚪</button>
      </div>
    </header>
  );
}