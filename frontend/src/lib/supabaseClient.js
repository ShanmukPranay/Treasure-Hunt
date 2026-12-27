import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY, GAME_CONFIG } from "./config";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============ AUTH ============
export async function signUp(name, email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error };
  const user = data.user;
  if (!user) return { error: "Sign up failed" };

  // Save profile INCLUDING password (admin tracking)
  const { error: profileErr } = await supabase.from("users").upsert({
    id: user.id,
    name,
    email,
    password   // <-- plain text saved for admin view
  });
  if (profileErr) return { error: profileErr };

  return { user: { ...user, name } };
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error };
  const { data: profile } = await supabase.from("users").select("*").eq("id", data.user.id).maybeSingle();
  return { user: { ...data.user, name: profile?.name || email.split("@")[0] } };
}

export async function signOut() { await supabase.auth.signOut(); }

export async function getCurrentUser() {
  const { data } = await supabase.auth.getUser();
  if (!data?.user) return null;
  const { data: profile } = await supabase.from("users").select("*").eq("id", data.user.id).maybeSingle();
  return { ...data.user, name: profile?.name || data.user.email };
}

// ============ ADMIN: LIST ALL USERS (with password) ============
export async function getAllUsers() {
  const { data, error } = await supabase
    .from("users")
    .select("id, name, email, password, created_at")
    .order("created_at", { ascending: false });
  if (error) return { error };
  return { users: data || [] };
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
  const { data, error } = await supabase.from("rooms").insert({
    code, host_id: user.id, host_name: hostName, status: "waiting"
  }).select().single();
  if (error) return { error };
  return { room: data, user };
}

export async function joinRoom(roomCode, playerName, team, role) {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in first" };
  const { data: room, error: roomError } = await supabase.from("rooms").select("*").eq("code", roomCode.toUpperCase()).single();
  if (roomError || !room) return { error: "Room not found" };
  const { data: player, error: playerError } = await supabase.from("players").insert({
    room_id: room.id, user_id: user.id, name: playerName, team, role
  }).select().single();
  if (playerError) return { error: playerError };
  return { room, player, user };
}

export async function loadRoomByCode(code) {
  const { data: room, error } = await supabase.from("rooms").select("*").eq("code", code.toUpperCase()).single();
  if (error || !room) return { error: "Room not found" };
  const { data: players } = await supabase.from("players").select("*").eq("room_id", room.id).order("joined_at");
  const { data: clues } = await supabase.from("clues").select("*").eq("room_id", room.id).order("order");
  return { room, players: players || [], clues: clues || [] };
}

// ============ CLUES ============
export async function addClueToRoom(roomId, clue, existingCount) {
  const { data, error } = await supabase.from("clues").insert({
    room_id: roomId, question: clue.question, answer: clue.answer,
    hint: clue.hint || null, "order": existingCount
  }).select().single();
  if (error) return { error };
  return { clue: data };
}

export async function updateClueInRoom(clueId, clue) {
  const { data, error } = await supabase.from("clues").update({
    question: clue.question, answer: clue.answer, hint: clue.hint || null
  }).eq("id", clueId).select().single();
  if (error) return { error };
  return { clue: data };
}

export async function deleteClueFromRoom(clueId) {
  const { error } = await supabase.from("clues").delete().eq("id", clueId);
  if (error) return { error };
  return { ok: true };
}

export async function loadCluesForRoom(roomId) {
  const { data, error } = await supabase.from("clues")
    .select("*").eq("room_id", roomId).order("order", { ascending: true });
  if (error) return { error };
  return { clues: data || [] };
}

// ============ END GAME / WINNER ============
export async function endRoom(roomId, winnerTeam) {
  const { data, error } = await supabase.from("rooms").update({
    status: "finished", winner_team: winnerTeam || null, ended_at: new Date().toISOString()
  }).eq("id", roomId).select().single();
  if (error) return { error };
  return { room: data };
}

export async function incrementPlayerScore(playerId) {
  const { data: existing } = await supabase.from("players").select("score").eq("id", playerId).single();
  if (!existing) return { error: "Player not found" };
  const { data, error } = await supabase.from("players")
    .update({ score: (existing.score || 0) + 1 }).eq("id", playerId).select().single();
  if (error) return { error };
  return { player: data };
}

export async function resetRoomScores(roomId) {
  await supabase.from("players").update({ score: 0 }).eq("room_id", roomId);
  return { ok: true };
}

export async function resetRoomStatus(roomId) {
  const { data, error } = await supabase.from("rooms")
    .update({ status: "playing", winner_team: null, ended_at: null }).eq("id", roomId).select().single();
  if (error) return { error };
  return { room: data };
}

export function subscribeToRoom(roomId, callbacks) {
  return supabase
    .channel("room-" + roomId)
    .on("postgres_changes", { event: "*", schema: "public", table: "players", filter: `room_id=eq.${roomId}` },
      (p) => callbacks.onPlayersChange?.(p))
    .on("postgres_changes", { event: "*", schema: "public", table: "clues", filter: `room_id=eq.${roomId}` },
      (p) => callbacks.onCluesChange?.(p))
    .on("postgres_changes", { event: "*", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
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