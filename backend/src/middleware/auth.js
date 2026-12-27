import { supabaseAdmin } from "../supabase.js";

/**
 * Verifies the Supabase JWT from the Authorization: Bearer <token> header.
 * Attaches req.user (auth.users row) if valid.
 */
export async function requireUser(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing Authorization token" });

  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return res.status(401).json({ error: "Invalid or expired token" });

  req.user = user;
  next();
}

/**
 * Checks that req.user.id is the host of the room in :code.
 */
export async function requireHost(req, res, next) {
  try {
    const { code } = req.params;
    const { data: room, error } = await supabaseAdmin
      .from("rooms").select("*").eq("code", code.toUpperCase()).single();

    if (error || !room) return res.status(404).json({ error: "Room not found" });
    if (room.host_id !== req.user.id) return res.status(403).json({ error: "Host only" });

    req.room = room;
    next();
  } catch (err) {
    console.error("requireHost:", err);
    res.status(500).json({ error: "Server error" });
  }
}

export function errorHandler(err, _req, res, _next) {
  console.error("💥", err);
  res.status(500).json({ error: err.message || "Internal server error" });
}