import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY, GAME_CONFIG } from "./config";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "HUNT-";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export async function signInAnon(name, email) {
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) return { error };

  await supabase.from("users").upsert({
    id: data.user.id,
    name,
    email,
    role: "host",
    created_at: new Date().toISOString()
  });
  return { user: data.user };
}

export async function signOut() {
  await supabase.auth.signOut();
}

export async function createRoom(hostName, hostEmail) {
  const code = generateRoomCode();
  const { user, error: authError } = await signInAnon(hostName, hostEmail);
  if (authError) return { error: authError };

  const { data, error } = await supabase
    .from("rooms")
    .insert({
      code,
      host_id: user.id,
      host_name: hostName,
      status: "waiting",
      created_at: new Date().toISOString()
    })
    .select()
    .single();

  if (error) return { error };
  return { room: data, user };
}

export async function joinRoom(roomCode, playerName, team, role) {
  const { data: room, error: roomError } = await supabase
    .from("rooms")
    .select("*")
    .eq("code", roomCode)
    .single();

  if (roomError || !room) return { error: "Room not found" };

  const { user, error: authError } = await signInAnon(playerName, "");
  if (authError) return { error: authError };

  const { data: player, error: playerError } = await supabase
    .from("players")
    .insert({
      room_id: room.id,
      user_id: user.id,
      name: playerName,
      team,
      role,
      joined_at: new Date().toISOString()
    })
    .select()
    .single();

  if (playerError) return { error: playerError };
  return { room, player, user };
}

export function subscribeToRoom(roomId, callbacks) {
  return supabase
    .channel("room-" + roomId)
    .on("postgres_changes",
      { event: "*", schema: "public", table: "players", filter: `room_id=eq.${roomId}` },
      (p) => callbacks.onPlayersChange?.(p))
    .on("postgres_changes",
      { event: "*", schema: "public", table: "clues", filter: `room_id=eq.${roomId}` },
      (p) => callbacks.onCluesChange?.(p))
    .on("postgres_changes",
      { event: "*", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
      (p) => callbacks.onRoomChange?.(p))
    .subscribe();
}

// ---------- RANDOM ROLE ASSIGNMENT ----------
export function assignRandomRole(existingPlayers = []) {
  const used = existingPlayers.map((p) => p.role).filter(Boolean);
  const available = GAME_CONFIG.ROLES.filter((r) => !used.includes(r));
  const pool = available.length > 0 ? available : GAME_CONFIG.ROLES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickRoleForTeam(teamName, allTeams) {
  const team = allTeams.find((t) => t.name === teamName);
  const existing = team ? team.players : [];
  return assignRandomRole(existing);
}