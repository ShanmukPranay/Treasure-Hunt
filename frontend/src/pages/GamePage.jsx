import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as supabaseService from "../lib/supabaseClient";
import { useGame } from "../context/GameContext";
import Topbar from "../components/Topbar";
import TeamsPanel from "../components/TeamsPanel";
import CluePanel from "../components/CluePanel";
import HostPanel from "../components/HostPanel";
import WinnerOverlay from "../components/WinnerOverlay";

export default function GamePage() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const { loading, game } = useGame();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Wait up to 1.5s for supabase to restore session from localStorage
      let u = await supabaseService.getCurrentUser();
      if (!u) {
        await new Promise((r) => setTimeout(r, 600));
        u = await supabaseService.getCurrentUser();
      }
      if (cancelled) return;
      if (!u) { navigate("/login"); return; }
      setUser(u);
      setChecking(false);
    })();
    return () => { cancelled = true; };
  }, [navigate]);

  if (checking || loading) {
    return <div className="screen active" style={{ padding: 40 }}>Loading...</div>;
  }
  if (!user) return null;

  if (!game.roomId) {
    return (
      <div className="screen active" style={{ padding: 40, textAlign: "center" }}>
        <h2 style={{ marginBottom: 16 }}>No active room</h2>
        <button className="btn btn-primary" onClick={() => navigate("/lobby")}>Go to Lobby</button>
      </div>
    );
  }

  return (
    <div className="screen active" id="gameScreen">
      <Topbar />
      <div className="game-grid">
        <TeamsPanel />
        <CluePanel />
        <HostPanel />
      </div>
      <WinnerOverlay />
    </div>
  );
}