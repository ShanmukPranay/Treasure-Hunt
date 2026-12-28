import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGame } from "../context/GameContext";
import * as supabaseService from "../lib/supabaseClient";

const ADMIN_EMAIL = "shanmukharaveeti77@gmail.com";

export default function LobbyPage() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState("create");
  const [joinCode, setJoinCode] = useState("");
  const [team, setTeam] = useState("Red");
  const [loading, setLoading] = useState(false);

  const { hostRoom, joinExistingRoom, game, session } = useGame();
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const u = await supabaseService.getCurrentUser();
      if (!u) { navigate("/login"); return; }
      setUser(u);
      setChecking(false);
    })();
  }, [navigate]);

  useEffect(() => {
    if (checking) return;
    if (session?.roomCode && session?.userId === user?.id && game.roomId) {
      navigate("/game");
    }
  }, [checking, session, game.roomId, user, navigate]);

  async function handleCreate() {
    setLoading(true);
    const { error } = await hostRoom(user.name, user.email);
    setLoading(false);
    if (error) return alert("Error: " + (error.message || error));
    navigate("/game");
  }

  async function handleJoin() {
    if (!joinCode.trim()) return alert("Enter room code");
    setLoading(true);
    const { error } = await joinExistingRoom(joinCode.toUpperCase(), user.name, team);
    setLoading(false);
    if (error) return alert("Error: " + (error.message || error));
    navigate("/game");
  }

  if (checking) return <div className="screen active" style={{ padding: 40 }}>Loading...</div>;

  const isAdmin = (user.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();

  return (
    <div className="screen active" id="authScreen">
      <div className="auth-card">
        <div className="brand">
          <span className="brand-icon">🏴‍☠️</span>
          <h1>TREASURE <span>HUNT</span></h1>
          <p className="tagline">Welcome, {user.name}</p>
        </div>

        <div className="auth-tabs">
          <button className={`tab-btn ${tab === "create" ? "active" : ""}`} onClick={() => setTab("create")}>
            Create Room
          </button>
          <button className={`tab-btn ${tab === "join" ? "active" : ""}`} onClick={() => setTab("join")}>
            Join Room
          </button>
        </div>

        {tab === "create" && (
          <div className="tab-panel active">
            <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
              {loading ? "Creating..." : "🚀 Create Room"}
            </button>
            <p className="muted" style={{ textAlign: "center", marginTop: 12 }}>
              Your role is assigned randomly when you enter the game
            </p>
          </div>
        )}

        {tab === "join" && (
          <div className="tab-panel active">
            <label className="field">
              <span>Room Code</span>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="HUNT-XXXX" />
            </label>
            <label className="field">
              <span>Preferred Team</span>
              <select value={team} onChange={(e) => setTeam(e.target.value)}>
                <option value="Red">🔴 Red Team</option>
                <option value="Blue">🔵 Blue Team</option>
                <option value="Green">🟢 Green Team</option>
                <option value="Yellow">🟡 Yellow Team</option>
              </select>
            </label>
            <button className="btn btn-primary" onClick={handleJoin} disabled={loading}>
              {loading ? "Joining..." : "🔗 Join Room"}
            </button>
            <p className="muted" style={{ textAlign: "center", marginTop: 12 }}>
              Your role is assigned randomly when you enter the game
            </p>
          </div>
        )}

        {/* ADMIN-ONLY button on lobby */}
        {isAdmin && (
          <button
            className="btn btn-ghost"
            style={{ width: "100%", marginTop: 16 }}
            onClick={() => navigate("/admin/users")}
          >
            👑 View Registered Users (Admin)
          </button>
        )}
      </div>
    </div>
  );
}