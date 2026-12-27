import { Router } from "express";
import { supabaseAdmin } from "../supabase.js";
import { requireUser, requireHost } from "../middleware/auth.js";

const router = Router();
const ROLES = ["Detective", "Analyst", "Rogue", "Navigator"];

// PATCH /api/players/:code/:playerId  { role }
router.patch("/:code/:playerId", requireUser, requireHost, async (req, res, next) => {
  try {
    const { playerId } = req.params;
    const { role } = req.body;
    if (!ROLES.includes(role)) return res.status(400).json({ error: "Invalid role" });

    const { data, error } = await supabaseAdmin
      .from("players").update({ role })
      .eq("id", playerId).eq("room_id", req.room.id)
      .select().single();
    if (error) throw error;
    res.json({ player: data });
  } catch (err) { next(err); }
});

// DELETE /api/players/:code/:playerId
router.delete("/:code/:playerId", requireUser, requireHost, async (req, res, next) => {
  try {
    const { playerId } = req.params;
    const { error } = await supabaseAdmin
      .from("players").delete().eq("id", playerId).eq("room_id", req.room.id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;