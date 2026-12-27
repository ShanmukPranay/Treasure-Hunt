import { Router } from "express";
import { customAlphabet } from "nanoid";
import { supabaseAdmin } from "../supabase.js";
import { requireUser } from "../middleware/auth.js";

const router = Router();
const nano = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 4);
const makeCode = () => "HUNT-" + nano();
const ROLES = ["Detective", "Analyst", "Rogue", "Navigator"];

async function pickRandomRole(roomId, team) {
  const { data: existing } = await supabaseAdmin
    .from("players").select("role").eq("room_id", roomId).eq("team", team);
  const used = (existing || []).map((p) => p.role).filter(Boolean);
  const available = ROLES.filter((r) => !used.includes(r));
  const pool = available.length ? available : ROLES;
  return pool[Math.floor(Math.random() * pool.length)];
}

// POST /api/rooms  { hostName }
router.post("/", requireUser, async (req, res, next) => {
  try {
    const { hostName } = req.body;
    if (!hostName) return res.status(400).json({ error: "hostName required" });

    let code, tries = 0;
    do {
      code = makeCode();
      const { data: dup } = await supabaseAdmin
        .from("rooms").select("id").eq("code", code).maybeSingle();
      if (!dup) break;
      tries++;
    } while (tries < 5);

    if (tries === 5) return res.status(500).json({ error: "Could not generate unique code" });

    const { data: room, error: roomErr } = await supabaseAdmin
      .from("rooms").insert({
        code,
        host_id: req.user.id,
        host_name: hostName,
        status: "waiting"
      }).select().single();
    if (roomErr) throw roomErr;

    const role = await pickRandomRole(room.id, "Red");
    const { data: player, error: playerErr } = await supabaseAdmin
      .from("players").insert({
        room_id: room.id,
        user_id: req.user.id,
        name: hostName,
        team: "Red",
        role
      }).select().single();
    if (playerErr) throw playerErr;

    res.json({ room, hostPlayer: player });
  } catch (err) { next(err); }
});

// GET /api/rooms/:code
router.get("/:code", async (req, res, next) => {
  try {
    const { code } = req.params;
    const { data: room, error } = await supabaseAdmin
      .from("rooms").select("*").eq("code", code.toUpperCase()).single();
    if (error || !room) return res.status(404).json({ error: "Room not found" });

    const { data: players } = await supabaseAdmin
      .from("players").select("*").eq("room_id", room.id).order("joined_at");
    const { data: clues } = await supabaseAdmin
      .from("clues").select("*").eq("room_id", room.id).order("order");

    res.json({ room, players: players || [], clues: clues || [] });
  } catch (err) { next(err); }
});

// POST /api/rooms/:code/join  { name, team }
router.post("/:code/join", requireUser, async (req, res, next) => {
  try {
    const { code } = req.params;
    const { name, team } = req.body;
    if (!name || !team) return res.status(400).json({ error: "name & team required" });

    const { data: room, error: roomErr } = await supabaseAdmin
      .from("rooms").select("*").eq("code", code.toUpperCase()).single();
    if (roomErr || !room) return res.status(404).json({ error: "Room not found" });

    const { data: teamPlayers } = await supabaseAdmin
      .from("players").select("*").eq("room_id", room.id).eq("team", team);
    if ((teamPlayers?.length || 0) >= 4) {
      return res.status(400).json({ error: "Team is full (max 4 players)" });
    }

    const role = await pickRandomRole(room.id, team);
    const { data: player, error: playerErr } = await supabaseAdmin
      .from("players").insert({
        room_id: room.id,
        user_id: req.user.id,
        name, team, role
      }).select().single();
    if (playerErr) throw playerErr;

    res.json({ player, room });
  } catch (err) { next(err); }
});

export default router;