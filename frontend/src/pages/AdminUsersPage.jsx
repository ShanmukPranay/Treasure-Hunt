import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as supabaseService from "../lib/supabaseClient";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const me = await supabaseService.getCurrentUser();
      if (!me) { navigate("/login"); return; }

      // Only allow your admin email to view passwords
      const ADMIN_EMAIL = "shanmukharaveeti77@gmail.com";
      if (me.email !== ADMIN_EMAIL) {
        alert("Admin only");
        navigate("/lobby");
        return;
      }

      const { users, error } = await supabaseService.getAllUsers();
      if (error) setError(error.message || "Failed to load users");
      else setUsers(users);
      setLoading(false);
    })();
  }, [navigate]);

  return (
    <div className="screen active" style={{ padding: 30, maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-display)", color: "var(--gold-bright)", letterSpacing: 2 }}>
          👑 ADMIN — REGISTERED USERS
        </h1>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate("/lobby")}>← Back to Lobby</button>
      </div>

      {loading && <p>Loading users...</p>}
      {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

      {!loading && !error && users.length === 0 && (
        <p className="muted">No users registered yet.</p>
      )}

      {!loading && !error && users.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{
            width: "100%", borderCollapse: "collapse",
            background: "rgba(0,0,0,0.4)", borderRadius: 12, overflow: "hidden"
          }}>
            <thead>
              <tr style={{ background: "rgba(212,175,55,0.2)", textAlign: "left" }}>
                <th style={{ padding: 12 }}>#</th>
                <th style={{ padding: 12 }}>Name</th>
                <th style={{ padding: 12 }}>Email</th>
                <th style={{ padding: 12 }}>Password</th>
                <th style={{ padding: 12 }}>Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id} style={{ borderTop: "1px solid rgba(212,175,55,0.15)" }}>
                  <td style={{ padding: 12, color: "var(--text-muted)" }}>{i + 1}</td>
                  <td style={{ padding: 12 }}>{u.name || "—"}</td>
                  <td style={{ padding: 12 }}>{u.email}</td>
                  <td style={{ padding: 12, fontFamily: "var(--font-mono)", color: "var(--gold-bright)" }}>
                    {u.password || "(not stored)"}
                  </td>
                  <td style={{ padding: 12, color: "var(--text-muted)", fontSize: "0.85rem" }}>
                    {u.created_at ? new Date(u.created_at).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}