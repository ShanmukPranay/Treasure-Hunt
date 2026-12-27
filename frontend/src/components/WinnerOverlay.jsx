import { useGame } from "../context/GameContext";
import { useNavigate } from "react-router-dom";

export default function WinnerOverlay() {
  const { game } = useGame();
  const navigate = useNavigate();

  if (game.status !== "finished") return null;

  const winner = game.winnerTeam || "—";
  const scores = game.scores || {};

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 999, backdropFilter: "blur(8px)"
    }}>
      <div className="auth-card" style={{ textAlign: "center", maxWidth: 520 }}>
        <div className="brand">
          <span className="brand-icon">🏆</span>
          <h1>GAME <span>OVER</span></h1>
          <p className="tagline">The treasure hunt has ended</p>
        </div>
        <p style={{ fontSize: "1.4rem", marginBottom: 24 }}>
          Winning Team: <b style={{ color: "var(--gold)" }}>{winner}</b>
        </p>
        <div style={{ marginBottom: 24 }}>
          {Object.keys(scores).length > 0 ? (
            Object.entries(scores).map(([team, score]) => (
              <p key={team}><b>{team}</b>: {score} correct</p>
            ))
          ) : (
            <p className="muted">No scores recorded</p>
          )}
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/lobby")}>🏠 Back to Lobby</button>
      </div>
    </div>
  );
}