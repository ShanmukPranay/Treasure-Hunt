import { useState, useEffect } from "react";
import { useGame } from "../context/GameContext";

export default function HostPanel() {
  const { game, saveClue, addClue, addAutoClues, deleteClue, resetGame, endGame } = useGame();
  const currentClue = game.clues[game.currentClueIndex] || { question: "", answer: "", hint: "" };
  const [edit, setEdit] = useState(currentClue);
  const [newClue, setNewClue] = useState({ question: "", answer: "", hint: "" });
  const [adding, setAdding] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => { setEdit(currentClue); }, [game.currentClueIndex, game.clues]);

  if (!game.isHost) return null;

  function toast(msg, type = "info") {
    if (window.showToast) window.showToast(msg, type);
    else alert(msg);
  }

  async function handleAdd() {
    if (!newClue.question.trim() || !newClue.answer.trim()) return toast("Question and answer required", "error");
    setAdding(true);
    await addClue(newClue);
    setNewClue({ question: "", answer: "", hint: "" });
    setAdding(false);
    toast("Clue added!", "success");
  }

  async function handleAutoClues() {
    setSeeding(true);
    const { error } = await addAutoClues();
    setSeeding(false);
    if (error) return toast(error.message || "Failed to add auto clues", "error");
    toast("10 auto clues added!", "success");
  }

  async function handleSave() {
    if (!currentClue?.id) return toast("No clue selected to edit. Add a clue first.", "error");
    if (!edit.question.trim() || !edit.answer.trim()) return toast("Question and answer required", "error");
    await saveClue(game.currentClueIndex, edit);
    toast("Clue saved!", "success");
  }

  async function handleDelete() {
    if (!currentClue?.id) return;
    if (!confirm("Delete this clue?")) return;
    await deleteClue(game.currentClueIndex);
    toast("Clue deleted", "info");
  }

  async function handleEndGame() {
    if (!confirm("End the game now and declare a winner?")) return;
    const scores = game.scores || {};
    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const winner = sorted[0]?.[0] || game.teams[0].name;
    await endGame(winner);
  }

  return (
    <aside className="panel host-panel visible">
      <div className="panel-head"><h3>⚙️ Host Controls</h3></div>

      {/* AUTO CLUES BUTTON — visible at the very top */}
      <div
        className="host-section"
        style={{
          borderColor: "var(--gold)",
          background: "linear-gradient(135deg, rgba(212,175,55,0.15), rgba(0,0,0,0.3))",
          boxShadow: "0 0 28px -10px var(--gold-glow)"
        }}
      >
        <h4>⚡ Quick Start</h4>
        <p className="muted" style={{ fontSize: "0.8rem" }}>
          No clues yet? Let the system fill 10 ready-made riddles instantly.
        </p>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleAutoClues}
          disabled={seeding}
        >
          {seeding ? "Adding 10 clues..." : "⚡ Auto Add 10 Clues"}
        </button>
      </div>

      <div className="host-section" style={{ borderColor: "var(--gold)" }}>
        <h4>➕ Add New Clue (unlimited)</h4>
        <label className="field"><span>Question</span>
          <textarea value={newClue.question} onChange={(e) => setNewClue({ ...newClue, question: e.target.value })} placeholder="Enter riddle or question..." />
        </label>
        <label className="field"><span>Answer</span>
          <input value={newClue.answer} onChange={(e) => setNewClue({ ...newClue, answer: e.target.value })} placeholder="Correct answer" />
        </label>
        <label className="field"><span>Hint (optional)</span>
          <input value={newClue.hint} onChange={(e) => setNewClue({ ...newClue, hint: e.target.value })} placeholder="Optional hint" />
        </label>
        <button className="btn btn-primary btn-sm" onClick={handleAdd} disabled={adding}>
          {adding ? "Adding..." : "➕ Add Clue"}
        </button>
        <p className="muted">Total clues: {game.clues.length}</p>
      </div>

      {currentClue?.id && (
        <div className="host-section">
          <h4>✏️ Edit Current Clue</h4>
          <label className="field"><span>Question</span>
            <textarea value={edit.question} onChange={(e) => setEdit({ ...edit, question: e.target.value })} />
          </label>
          <label className="field"><span>Answer</span>
            <input value={edit.answer} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} />
          </label>
          <label className="field"><span>Hint</span>
            <input value={edit.hint || ""} onChange={(e) => setEdit({ ...edit, hint: e.target.value })} />
          </label>
          <div className="host-btn-row">
            <button className="btn btn-primary btn-sm" onClick={handleSave}>💾 Save Clue</button>
            <button className="btn btn-ghost btn-sm" onClick={handleDelete}>🗑 Delete</button>
          </div>
        </div>
      )}

      <div className="host-section">
        <h4>🎮 Game Controls</h4>
        <div className="host-btn-row">
          <button className="btn btn-ghost btn-sm" onClick={resetGame}>🔄 Reset</button>
          <button className="btn btn-primary btn-sm" onClick={handleEndGame}>🏁 End Game</button>
        </div>
      </div>
    </aside>
  );
}