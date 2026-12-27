import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import * as supabaseService from "../lib/supabaseClient";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      if (window.showToast) window.showToast("Fill email & password", "error");
      else alert("Fill email & password");
      return;
    }
    setLoading(true);
    localStorage.removeItem("th_session");
    const { error } = await supabaseService.signIn(email, password);
    setLoading(false);
    if (error) {
      if (window.showToast) window.showToast(error.message || "Login failed", "error");
      else alert("Error: " + (error.message || error));
      return;
    }
    window.location.href = "/lobby";
  }

  return (
    <div className="screen active" id="authScreen">
      <div className="auth-card">
        <div className="brand">
          <span className="brand-icon">🏴‍☠️</span>
          <h1>WELCOME <span>BACK</span></h1>
          <p className="tagline">Sign in to continue</p>
        </div>

        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </label>

        <button className="btn btn-primary" onClick={handleLogin} disabled={loading}>
          {loading ? "Signing in..." : "🔓 Sign In"}
        </button>

        <p style={{ textAlign: "center", marginTop: 18, color: "var(--text-muted)", fontSize: "0.9rem" }}>
          New here? <Link to="/register" style={{ color: "var(--gold)" }}>Create Account</Link>
        </p>
      </div>
    </div>
  );
}