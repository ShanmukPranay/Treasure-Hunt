import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY, GAME_CONFIG } from "./config";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============ AUTH ============
export async function signUp(name, email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error };

  const user = data.user;
  if (!user) return { error: "Sign up failed" };

  const { error: profileErr } = await supabase.from("users").upsert({
    id: user.id,
    name,
    email
  });
  if (profileErr) return { error: profileErr };

  return { user: { ...user, name } };
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error };

  const { data: profile } = await supabase
    .from("users").select("*").eq("id", data.user.id).maybeSingle();

  return { user: { ...data.user, name: profile?.name || email.split("@")[0] } };
}

export async function signOut() {
  await supabase.auth.signOut();
}

export async function getCurrentUser() {
  const { data } = await supabase.auth.getUser();
  if (!data?.user) return null;

  const { data: profile } = await supabase
    .from("users").select("*").eq("id", data.user.id).maybeSingle();

  return { ...data.user, name: profile?.name || data.user.email };
}

// ============ ROOMS ============
export function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "HUNT-";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export async function createRoom(hostName, hostEmail) {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in first" };

  const code = generateRoomCode();

  const { data, error } = await supabase
    .from("rooms")
    .insert({
      code,
      host_id: user.id,
      host_name: hostName,
      status: "waiting"
    })
    .select()
    .single();

  if (error) return { error };
  return { room: data, user };
}

export async function joinRoom(roomCode, playerName, team, role) {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in first" };

  const { data: room, error: roomError } = await supabase
    .from("rooms").select("*").eq("code", roomCode.toUpperCase()).single();
  if (roomError || !room) return { error: "Room not found" };

  const { data: player, error: playerError } = await supabase
    .from("players")
    .insert({
      room_id: room.id,
      user_id: user.id,
      name: playerName,
      team,
      role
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

// ============ RANDOM ROLE ============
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