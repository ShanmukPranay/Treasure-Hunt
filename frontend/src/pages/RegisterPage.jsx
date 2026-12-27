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
    if (!name.trim() || !email.trim() || !password.trim()) return alert("Please fill all fields");
    if (password.length < 6) return alert("Password must be at least 6 characters");

    setLoading(true);
    localStorage.removeItem("th_session");
    const { error } = await supabaseService.signUp(name, email, password);
    setLoading(false);

    if (error) return alert("Error: " + (error.message || error));
    alert("✅ Account created! Please sign in.");
    navigate("/login");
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