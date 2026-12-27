import { useGame } from "../context/GameContext";

export default function TeamsPanel() {
  const { game, addTeam } = useGame();

  return (
    <aside className="panel teams-panel">
      <div className="panel-head">
        <h3>👥 Teams</h3>
        {game.isHost && (
          <button className="btn btn-ghost btn-xs" onClick={addTeam}>+ Team</button>
        )}
      </div>
      <div className="teams-list">
        {game.teams.map((team) => (
          <div key={team.name} className="team-card" style={{ borderLeftColor: team.color }}>
            <div className="team-card-head">
              <span><span style={{ color: team.color }}>●</span> {team.name}</span>
              <span className="muted">{team.players.length}/4</span>
            </div>
            <div className="team-players">
              {team.players.map((p, i) => (
                <div key={i} className="player-chip">
                  {p.name} <span className="role-tag">{p.role}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="panel-foot">
        <span className="muted">Max 4 players per team</span>
      </div>
    </aside>
  );
}
