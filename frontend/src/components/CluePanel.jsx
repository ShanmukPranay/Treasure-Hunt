import { useState } from "react";
import { useGame } from "../context/GameContext";

export default function CluePanel() {
  const { game, submitAnswer, useHint, advanceClue } = useGame();
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState({ msg: "", type: "" });

  const activeTeam = game.teams[game.activeTeamIndex % game.teams.length];
  const currentClue = game.clues[game.currentClueIndex];
  const noClues = game.clues.length === 0;
  const waitingMoreClues = !currentClue && game.clues.length > 0 && game.currentClueIndex >= game.clues.length;

  function showFeedback(msg, type = "info") {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback({ msg: "", type: "" }), 4000);
  }

  function handleSubmit() {
    if (!answer.trim()) return showFeedback("Type an answer first", "error");
    const res = submitAnswer(answer);
    if (res.correct) {
      setAnswer("");
      showFeedback("✅ Correct! Next clue...", "success");
    } else {
      showFeedback("❌ Wrong answer, try again!", "error");
    }
  }

  function handleHint() {
    if (game.hintUsed) return showFeedback("Hint already used!", "error");
    useHint();
    showFeedback("💡 " + (currentClue?.hint || "No hint available"), "info");
  }

  const mm = String(Math.floor(game.timerSeconds / 60)).padStart(2, "0");
  const ss = String(game.timerSeconds % 60).padStart(2, "0");

  return (
    <main className="panel clue-panel">
      <div className="panel-head">
        <h3>🔍 Current Clue</h3>
        <span className="clue-progress">
          Clue <b>{Math.min(game.currentClueIndex + 1, game.clues.length)}</b> / <b>{game.clues.length}</b>
        </span>
      </div>

      <div className="clue-card">
        <div className="clue-team">Active: {activeTeam?.name || "—"}</div>
        <p className="clue-text">
          {noClues && (game.isHost
            ? "👇 Add your first clue in the Host Controls panel on the right!"
            : "⏳ Waiting for host to add the first clue...")}
          {waitingMoreClues && "⏳ Waiting for host to add the next clue..."}
          {currentClue && currentClue.question}
        </p>
        <div className="clue-meta">
          <span>⏱ {mm}:{ss}</span>
          <span>⏳ No deadline</span>
        </div>
      </div>

      {currentClue && (
        <>
          <div className="answer-row">
            <input
              className="answer-input"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="Type your answer..."
            />
            <button className="btn btn-primary" onClick={handleSubmit}>Submit</button>
          </div>

          <div className="clue-actions">
            <button className="btn btn-ghost" onClick={handleHint}>💡 Use Hint</button>
            {game.isHost && (
              <button className="btn btn-ghost" onClick={advanceClue}>⏩ Next Clue</button>
            )}
          </div>
        </>
      )}

      <div className={`feedback ${feedback.type}`}>{feedback.msg}</div>
    </main>
  );
}