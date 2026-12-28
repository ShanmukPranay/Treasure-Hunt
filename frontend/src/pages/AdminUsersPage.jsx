import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as supabaseService from "../lib/supabaseClient";

const ADMIN_EMAIL = "shanmukharaveeti77@gmail.com";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [denied, setDenied] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const me = await supabaseService.getCurrentUser();
      if (!me) { navigate("/login"); return; }

      // 🔒 Strict admin check — only your email can see this page
      if ((me.email || "").toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        setDenied(true);
        setLoading(false);
        window.showToast?.("Admin access only", "error");
        setTimeout(() => navigate("/lobby"), 1200);
        return;
      }

      const { users, error } = await supabaseService.getAllUsers();
      if (error) setError(error.message || "Failed to load users");
      else setUsers(users);
      setLoading(false);
    })();
  }, [navigate]);

  if (denied) {
    return (
      <div className="screen active" style={{ padding: 40, textAlign: "center" }}>
        <h2 style={{ color: "var(--danger)", marginBottom: 12 }}>🚫 Access Denied</h2>
        <p className="muted">This page is only available to the admin.</p>
      </div>
    );
  }

  return (
    <div className="screen active" style={{ padding: 30, maxWidth: 1100, margin: "0 auto" }}>
      <div className="admin-header">
        <h1>👑 ADMIN — REGISTERED USERS</h1>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate("/lobby")}>
          ← Back to Lobby
        </button>
      </div>

      {loading && <p className="muted">Loading users...</p>}
      {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

      {!loading && !error && users.length === 0 && (
        <p className="muted">No users registered yet.</p>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Password</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id}>
                  <td className="muted">{i + 1}</td>
                  <td>{u.name || "—"}</td>
                  <td>{u.email}</td>
                  <td className="pwd-cell">{u.password || "(not stored)"}</td>
                  <td className="muted" style={{ fontSize: "0.85rem" }}>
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