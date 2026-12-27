import { useState, useEffect } from "react";
import { useGame } from "../context/GameContext";

export default function HostPanel() {
  const { game, saveClue, addClue, resetGame, endGame } = useGame();
  const currentClue = game.clues[game.currentClueIndex] || { question: "", answer: "", hint: "" };

  const [edit, setEdit] = useState(currentClue);
  const [newClue, setNewClue] = useState({ question: "", answer: "", hint: "" });

  useEffect(() => {
    setEdit(currentClue);
  }, [game.currentClueIndex]);

  if (!game.isHost) return null;

  function handleSave() {
    if (!edit.question.trim() || !edit.answer.trim()) return alert("Question and answer required");
    saveClue(game.currentClueIndex, edit);
    alert("Clue saved!");
  }

  function handleAdd() {
    if (!newClue.question.trim() || !newClue.answer.trim()) return alert("Question and answer required");
    addClue(newClue);
    setNewClue({ question: "", answer: "", hint: "" });
    alert("Clue added!");
  }

  return (
    <aside className="panel host-panel visible">
      <div className="panel-head"><h3>⚙️ Host Controls</h3></div>

      <div className="host-section">
        <h4>Edit Current Clue</h4>
        <label className="field"><span>Question</span>
          <textarea value={edit.question} onChange={(e) => setEdit({ ...edit, question: e.target.value })} />
        </label>
        <label className="field"><span>Answer</span>
          <input value={edit.answer} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} />
        </label>
        <label className="field"><span>Hint</span>
          <input value={edit.hint || ""} onChange={(e) => setEdit({ ...edit, hint: e.target.value })} />
        </label>
        <button className="btn btn-primary btn-sm" onClick={handleSave}>💾 Save Clue</button>
      </div>

      <div className="host-section">
        <h4>Add New Clue</h4>
        <label className="field"><span>Question</span>
          <textarea value={newClue.question} onChange={(e) => setNewClue({ ...newClue, question: e.target.value })} />
        </label>
        <label className="field"><span>Answer</span>
          <input value={newClue.answer} onChange={(e) => setNewClue({ ...newClue, answer: e.target.value })} />
        </label>
        <label className="field"><span>Hint</span>
          <input value={newClue.hint} onChange={(e) => setNewClue({ ...newClue, hint: e.target.value })} />
        </label>
        <button className="btn btn-primary btn-sm" onClick={handleAdd}>➕ Add Clue</button>
      </div>

      <div className="host-section">
        <h4>Game Controls</h4>
        <div className="host-btn-row">
          <button className="btn btn-ghost btn-sm" onClick={resetGame}>🔄 Reset</button>
          <button className="btn btn-ghost btn-sm" onClick={() => confirm("End game?") && endGame()}>🏁 End Game</button>
        </div>
      </div>
    </aside>
  );
}
