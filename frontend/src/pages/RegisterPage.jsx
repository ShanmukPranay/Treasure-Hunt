import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import * as supabaseService from "../lib/supabaseClient";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleRegister() {
    const toast = (m, t = "info") => window.showToast ? window.showToast(m, t) : alert(m);

    if (!name.trim() || !email.trim() || !password.trim()) return toast("Please fill all fields", "error");
    if (password.length < 6) return toast("Password must be at least 6 characters", "error");

    setLoading(true);
    localStorage.removeItem("th_session");
    const { error } = await supabaseService.signUp(name, email, password);
    setLoading(false);

    if (error) return toast(error.message || "Sign up failed", "error");
    toast("Account created! Please sign in.", "success");
    setTimeout(() => navigate("/login"), 1200);
  }

  return (
    <div className="screen active" id="authScreen">
      <div className="auth-card">
        <div className="brand">
          <span className="brand-icon">🏴‍☠️</span>
          <h1>CREATE <span>ACCOUNT</span></h1>
          <p className="tagline">Join the crew</p>
        </div>

        <label className="field">
          <span>Your Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Captain Jack" />
        </label>
        <label className="field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="min 6 chars" />
        </label>

        <button className="btn btn-primary" onClick={handleRegister} disabled={loading}>
          {loading ? "Creating..." : "📝 Sign Up"}
        </button>

        <p style={{ textAlign: "center", marginTop: 18, color: "var(--text-muted)", fontSize: "0.9rem" }}>
          Already registered? <Link to="/login" style={{ color: "var(--gold)" }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}