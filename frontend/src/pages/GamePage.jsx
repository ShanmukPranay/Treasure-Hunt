import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as supabaseService from "../lib/supabaseClient";
import Topbar from "../components/Topbar";
import TeamsPanel from "../components/TeamsPanel";
import CluePanel from "../components/CluePanel";
import HostPanel from "../components/HostPanel";
import WinnerOverlay from "../components/WinnerOverlay";

export default function GamePage() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const u = await supabaseService.getCurrentUser();
      if (!u) { navigate("/login"); return; }
      setUser(u);
      setChecking(false);
    })();
  }, [navigate]);

  if (checking) return <div className="screen active">Loading...</div>;
  if (!user) return null;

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