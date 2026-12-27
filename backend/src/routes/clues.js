import { Router } from "express";
import { supabaseAdmin } from "../supabase.js";
import { requireUser, requireHost } from "../middleware/auth.js";

const router = Router();

// POST /api/clues/:code  { question, answer, hint }
router.post("/:code", requireUser, requireHost, async (req, res, next) => {
  try {
    const { question, answer, hint } = req.body;
    if (!question || !answer) return res.status(400).json({ error: "question & answer required" });

    const { data: last } = await supabaseAdmin
      .from("clues").select("order").eq("room_id", req.room.id)
      .order("order", { ascending: false }).limit(1).maybeSingle();
    const nextOrder = (last?.order ?? -1) + 1;

    const { data, error } = await supabaseAdmin
      .from("clues").insert({
        room_id: req.room.id,
        question, answer, hint: hint || null,
        order: nextOrder
      }).select().single();
    if (error) throw error;
    res.json({ clue: data });
  } catch (err) { next(err); }
});

// PUT /api/clues/:code/:clueId
router.put("/:code/:clueId", requireUser, requireHost, async (req, res, next) => {
  try {
    const { clueId } = req.params;
    const { question, answer, hint } = req.body;
    const { data, error } = await supabaseAdmin
      .from("clues")
      .update({ question, answer, hint: hint || null })
      .eq("id", clueId).eq("room_id", req.room.id)
      .select().single();
    if (error) throw error;
    res.json({ clue: data });
  } catch (err) { next(err); }
});

// DELETE /api/clues/:code/:clueId
router.delete("/:code/:clueId", requireUser, requireHost, async (req, res, next) => {
  try {
    const { clueId } = req.params;
    const { error } = await supabaseAdmin
      .from("clues").delete().eq("id", clueId).eq("room_id", req.room.id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;