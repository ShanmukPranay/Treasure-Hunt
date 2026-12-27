import { createContext, useContext, useState, useEffect, useRef } from "react";
import { GAME_CONFIG } from "../lib/config";
import * as supabaseService from "../lib/supabaseClient";
import { assignRandomRole } from "../lib/supabaseClient";

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem("th_session");
    return saved ? JSON.parse(saved) : null;
  });

  const [game, setGame] = useState({
    teams: [
      { name: "Red", color: "#e63946", players: [] },
      { name: "Blue", color: "#3a86ff", players: [] }
    ],
    clues: [],
    currentClueIndex: 0,
    activeTeamIndex: 0,
    hintUsed: false,
    timerSeconds: 0,
    isHost: false,
    roomId: null,
    roomCode: null,
    userId: null,
    userName: null,
    myRole: null,
    status: "waiting",
    winnerTeam: null,
    scores: {}
  });

  const timerRef = useRef(null);

  useEffect(() => {
    if (session) localStorage.setItem("th_session", JSON.stringify(session));
    else localStorage.removeItem("th_session");
  }, [session]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setGame((g) => {
        if (g.status === "finished") return g;
        return { ...g, timerSeconds: g.timerSeconds + 1 };
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  async function hostRoom(hostName, hostEmail) {
    const { room, user, error } = await supabaseService.createRoom(hostName, hostEmail);
    if (error) return { error };
    const myRole = assignRandomRole([]);

    setGame((g) => ({
      ...g,
      isHost: true,
      roomId: room.id,
      roomCode: room.code,
      userId: user.id,
      userName: hostName,
      myRole,
      status: room.status || "waiting",
      teams: g.teams.map((t) =>
        t.name === "Red"
          ? { ...t, players: [...t.players, { name: hostName, role: myRole, isHost: true, id: user.id, score: 0 }] }
          : t
      )
    }));

    setSession({ role: "host", roomCode: room.code, userId: user.id, userName: hostName, myRole });
    return { room };
  }

  async function joinExistingRoom(code, name, team) {
    const teamObj = game.teams.find((t) => t.name === team);
    const existing = teamObj ? teamObj.players : [];
    const assignedRole = assignRandomRole(existing);

    const { room, player, user, error } = await supabaseService.joinRoom(code, name, team, assignedRole);
    if (error) return { error };

    setGame((g) => ({
      ...g,
      isHost: false,
      roomId: room.id,
      roomCode: room.code,
      userId: user.id,
      userName: name,
      myRole: assignedRole,
      status: room.status || "waiting",
      teams: g.teams.map((t) =>
        t.name === team
          ? { ...t, players: [...t.players, { name, role: assignedRole, id: player.id, score: 0 }] }
          : t
      )
    }));

    setSession({ role: "player", roomCode: room.code, userId: user.id, userName: name, team, myRole: assignedRole });

    const { clues } = await supabaseService.loadCluesForRoom(room.id);
    if (clues) setGame((g) => ({ ...g, clues, currentClueIndex: g.currentClueIndex }));

    supabaseService.subscribeToRoom(room.id, {
      onRoomChange: (payload) => {
        const newRoom = payload.new;
        if (newRoom.status === "finished") {
          setGame((g) => ({ ...g, status: "finished", winnerTeam: newRoom.winner_team }));
        }
      },
      onCluesChange: async () => {
        const { clues } = await supabaseService.loadCluesForRoom(room.id);
        if (clues) setGame((g) => ({ ...g, clues }));
      }
    });

    return { room };
  }

  async function addClue(clue) {
    if (!game.roomId) return;
    const { clue: saved, error } = await supabaseService.addClueToRoom(game.roomId, clue, game.clues.length);
    if (error) return { error };
    setGame((g) => {
      const newClues = [...g.clues, saved];
      // if we were waiting past the last clue, resume at the new one
      const newIndex = Math.min(g.currentClueIndex, newClues.length - 1);
      return { ...g, clues: newClues, currentClueIndex: newIndex };
    });
    return { clue: saved };
  }

  async function saveClue(index, clue) {
    const existing = game.clues[index];
    if (!existing) return;
    const { clue: updated, error } = await supabaseService.updateClueInRoom(existing.id, clue);
    if (error) return { error };
    setGame((g) => {
      const clues = [...g.clues];
      clues[index] = updated;
      return { ...g, clues };
    });
    return { clue: updated };
  }

  async function deleteClue(index) {
    const existing = game.clues[index];
    if (!existing) return;
    await supabaseService.deleteClueFromRoom(existing.id);
    setGame((g) => ({ ...g, clues: g.clues.filter((_, i) => i !== index) }));
  }

  function submitAnswer(answer) {
    const clue = game.clues[game.currentClueIndex];
    if (!clue) return { correct: false, done: true };
    if (answer.trim().toLowerCase() === clue.answer.toLowerCase()) {
      const activeTeam = game.teams[game.activeTeamIndex % game.teams.length].name;
      const me = game.teams.flatMap(t => t.players).find(p => p.name === game.userName);
      if (me?.id) supabaseService.incrementPlayerScore(me.id);
      setGame((g) => {
        const scores = { ...g.scores };
        scores[activeTeam] = (scores[activeTeam] || 0) + 1;
        return { ...g, scores };
      });
      advanceClue();
      return { correct: true };
    }
    return { correct: false };
  }

  function advanceClue() {
    setGame((g) => {
      const nextIndex = g.currentClueIndex + 1;
      return {
        ...g,
        currentClueIndex: nextIndex,
        activeTeamIndex: (g.activeTeamIndex + 1) % g.teams.length,
        hintUsed: false,
        timerSeconds: 0
      };
    });
  }

  function useHint() { setGame((g) => ({ ...g, hintUsed: true })); }

  function addTeam() {
    setGame((g) => {
      if (g.teams.length >= GAME_CONFIG.MAX_TEAMS) return g;
      const names = Object.keys(GAME_CONFIG.TEAM_COLORS);
      const used = g.teams.map((t) => t.name);
      const next = names.find((n) => !used.includes(n));
      if (!next) return g;
      return { ...g, teams: [...g.teams, { name: next, color: GAME_CONFIG.TEAM_COLORS[next], players: [] }] };
    });
  }

  async function endGame(winnerTeam = null) {
    if (!game.isHost) return { error: "Only host can end the game" };
    let winner = winnerTeam;
    if (!winner) {
      const scores = game.scores || {};
      const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
      winner = sorted[0]?.[0] || game.teams[0].name;
    }
    const { room, error } = await supabaseService.endRoom(game.roomId, winner);
    if (error) return { error };
    setGame((g) => ({ ...g, status: "finished", winnerTeam: winner }));
    return { room, winner };
  }

  async function resetGame() {
    if (!game.isHost) return;
    await supabaseService.resetRoomScores(game.roomId);
    await supabaseService.resetRoomStatus(game.roomId);
    setGame((g) => ({
      ...g,
      currentClueIndex: 0,
      activeTeamIndex: 0,
      hintUsed: false,
      timerSeconds: 0,
      status: "playing",
      winnerTeam: null,
      scores: {}
    }));
  }

  function leave() {
    supabaseService.signOut();
    setSession(null);
    localStorage.removeItem("th_session");
  }

  return (
    <GameContext.Provider value={{
      session, game, hostRoom, joinExistingRoom, leave,
      submitAnswer, advanceClue, useHint, addTeam,
      saveClue, addClue, deleteClue,
      resetGame, endGame
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be inside GameProvider");
  return ctx;
}