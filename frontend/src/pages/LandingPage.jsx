import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();
  return (
    <div className="screen active" id="authScreen">
      <div className="auth-card">
        <div className="brand">
          <span className="brand-icon">🏴‍☠️</span>
          <h1>TREASURE <span>HUNT</span></h1>
          <p className="tagline">Multiplayer Clue Quest</p>
        </div>

        <p style={{ textAlign: "center", color: "var(--text-muted)", marginBottom: 24 }}>
          Register to unlock the map. Only registered pirates can create or join a room.
        </p>

        <button className="btn btn-primary" onClick={() => navigate("/register")}>
          📝 Create Account
        </button>
        <button
          className="btn btn-ghost"
          style={{ width: "100%", marginTop: 12 }}
          onClick={() => navigate("/login")}
        >
          🔓 Already have an account? Sign In
        </button>
      </div>
    </div>
  );
}