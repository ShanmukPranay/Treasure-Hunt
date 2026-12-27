export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export const GAME_CONFIG = {
  MAX_TEAMS: 6,
  MAX_PLAYERS_PER_TEAM: 4,
  MAX_CLUES: 999,               // unlimited (effectively)
  ROLES: ["Detective", "Analyst", "Rogue", "Navigator"],
  TEAM_COLORS: {
    Red: "#e63946",
    Blue: "#3a86ff",
    Green: "#2a9d8f",
    Yellow: "#f4a261",
    Purple: "#9d4edd",
    Orange: "#f77f00"
  },
  // Start with NO default clues — host adds their own, unlimited
  DEFAULT_CLUES: []
};