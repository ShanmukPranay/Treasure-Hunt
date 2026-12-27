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
    (async () => {
      const u = await supabaseService.getCurrentUser();
      if (!u) { navigate("/login"); return; }
      setUser(u);
      setChecking(false);
    })();
  }, [navigate]);

  if (checking || loading) return <div className="screen active" style={{padding:40}}>Loading...</div>;
  if (!user) return null;

  // If no active room after rehydrate → send back to lobby
  if (!game.roomId) {
    return (
      <div className="screen active" style={{padding:40}}>
        <p>No active room. <button className="btn btn-primary btn-sm" onClick={() => navigate("/lobby")}>Go to Lobby</button></p>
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