export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export const GAME_CONFIG = {
  MAX_TEAMS: 6,
  MAX_PLAYERS_PER_TEAM: 4,
  ROLES: ["Detective", "Analyst", "Rogue", "Navigator"],
  TEAM_COLORS: {
    Red: "#e63946",
    Blue: "#3a86ff",
    Green: "#2a9d8f",
    Yellow: "#f4a261",
    Purple: "#9d4edd",
    Orange: "#f77f00"
  },
  DEFAULT_CLUES: [
    { question: "I speak without a mouth and hear without ears. What am I?", answer: "echo", hint: "It repeats what you say" },
    { question: "What has keys but opens no locks?", answer: "keyboard", hint: "You use it to type" },
    { question: "The more you take, the more you leave behind. What am I?", answer: "footsteps", hint: "Follow the trail" }
  ]
};
