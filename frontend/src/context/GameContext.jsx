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
    clues: [...GAME_CONFIG.DEFAULT_CLUES],
    currentClueIndex: 0,
    activeTeamIndex: 0,
    hintUsed: false,
    timerSeconds: 0,
    isHost: false,
    roomId: null,
    roomCode: null,
    userId: null,
    userName: null,
    myRole: null
  });

  const timerRef = useRef(null);

  useEffect(() => {
    if (session) localStorage.setItem("th_session", JSON.stringify(session));
    else localStorage.removeItem("th_session");
  }, [session]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setGame((g) => ({ ...g, timerSeconds: g.timerSeconds + 1 }));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // ---------- HOST ROOM ----------
  async function hostRoom(hostName, hostEmail) {
    const { room, user, error } = await supabaseService.createRoom(hostName, hostEmail);
    if (error) return { error };

    const myRole = assignRandomRole([]); // host first player in Red

    setGame((g) => ({
      ...g,
      isHost: true,
      roomId: room.id,
      roomCode: room.code,
      userId: user.id,
      userName: hostName,
      myRole,
      teams: g.teams.map((t) =>
        t.name === "Red"
          ? { ...t, players: [...t.players, { name: hostName, role: myRole, isHost: true }] }
          : t
      )
    }));

    setSession({
      role: "host",
      roomCode: room.code,
      userId: user.id,
      userName: hostName,
      myRole
    });

    return { room };
  }

  // ---------- JOIN ROOM ----------
  async function joinExistingRoom(code, name, team) {
    // 1. Compute random role from current team players BEFORE calling Supabase
    const teamObj = game.teams.find((t) => t.name === team);
    const existing = teamObj ? teamObj.players : [];
    const assignedRole = assignRandomRole(existing);

    // 2. Insert player with the real role
    const { room, user, error } = await supabaseService.joinRoom(
      code,
      name,
      team,
      assignedRole
    );
    if (error) return { error };

    // 3. Update local teams + session
    setGame((g) => ({
      ...g,
      isHost: false,
      roomId: room.id,
      roomCode: room.code,
      userId: user.id,
      userName: name,
      myRole: assignedRole,
      teams: g.teams.map((t) =>
        t.name === team
          ? { ...t, players: [...t.players, { name, role: assignedRole }] }
          : t
      )
    }));

    setSession({
      role: "player",
      roomCode: room.code,
      userId: user.id,
      userName: name,
      team,
      myRole: assignedRole
    });

    return { room };
  }

  function leave() {
    supabaseService.signOut();
    setSession(null);
    localStorage.removeItem("th_session");
  }

  function submitAnswer(answer) {
    const clue = game.clues[game.currentClueIndex];
    if (!clue) return { correct: false, done: true };
    if (answer.trim().toLowerCase() === clue.answer.toLowerCase()) {
      advanceClue();
      return { correct: true };
    }
    return { correct: false };
  }

  function advanceClue() {
    setGame((g) => {
      if (g.currentClueIndex >= g.clues.length - 1) {
        return { ...g, currentClueIndex: g.clues.length };
      }
      return {
        ...g,
        currentClueIndex: g.currentClueIndex + 1,
        activeTeamIndex: (g.activeTeamIndex + 1) % g.teams.length,
        hintUsed: false,
        timerSeconds: 0
      };
    });
  }

  function useHint() {
    setGame((g) => ({ ...g, hintUsed: true }));
  }

  function addTeam() {
    setGame((g) => {
      if (g.teams.length >= GAME_CONFIG.MAX_TEAMS) return g;
      const names = Object.keys(GAME_CONFIG.TEAM_COLORS);
      const used = g.teams.map((t) => t.name);
      const next = names.find((n) => !used.includes(n));
      if (!next) return g;
      return {
        ...g,
        teams: [...g.teams, { name: next, color: GAME_CONFIG.TEAM_COLORS[next], players: [] }]
      };
    });
  }

  function saveClue(index, clue) {
    setGame((g) => {
      const clues = [...g.clues];
      clues[index] = clue;
      return { ...g, clues };
    });
  }

  function addClue(clue) {
    setGame((g) => ({ ...g, clues: [...g.clues, clue] }));
  }

  function resetGame() {
    setGame((g) => ({ ...g, currentClueIndex: 0, activeTeamIndex: 0, hintUsed: false, timerSeconds: 0 }));
  }

  function endGame() {
    setGame((g) => ({ ...g, currentClueIndex: g.clues.length }));
  }

  return (
    <GameContext.Provider
      value={{
        session,
        game,
        hostRoom,
        joinExistingRoom,
        leave,
        submitAnswer,
        advanceClue,
        useHint,
        addTeam,
        saveClue,
        addClue,
        resetGame,
        endGame
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be inside GameProvider");
  return ctx;
}