import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();
  return (
    <div className="screen active" id="authScreen">
      <div className="auth-card" style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            inset: "-40px",
            background:
              "radial-gradient(circle at 50% 0%, rgba(212,175,55,0.25), transparent 60%)",
            zIndex: -1,
            filter: "blur(30px)",
            pointerEvents: "none"
          }}
        />
        <div className="brand">
          <span className="brand-icon">🏴‍☠️</span>
          <h1>TREASURE <span>HUNT</span></h1>
          <p className="tagline">Multiplayer Clue Quest</p>
        </div>

        <p style={{ textAlign: "center", color: "var(--text-muted)", marginBottom: 26, fontSize: "0.92rem", lineHeight: 1.6 }}>
        <br />
        </p>

        <button className="btn btn-primary" onClick={() => navigate("/register")}>
          Create Account
        </button>
        <button
          className="btn btn-ghost"
          style={{ width: "100%", marginTop: 12 }}
          onClick={() => navigate("/login")}
        >
        Already have an account? Sign In
        </button>

        <p style={{ textAlign: "center", marginTop: 22, fontSize: "0.72rem", color: "var(--text-muted)", letterSpacing: 1 }}>
        </p>
      </div>
    </div>
  );
}