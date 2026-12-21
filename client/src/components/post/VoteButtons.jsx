import './VoteButtons.css';
export default function VoteButtons({ score, userVote, onVote, disabled }) {
// lw el user kan 3amel voue up asln yb2a el gded 0 
// lw mknsh 3amel vote yb2a el vote b 1
  function voteUp() {
    if (userVote === 1) {
      onVote(0);
    } else {
      onVote(1);
    }
  }

  function voteDown() {
    if (userVote === -1) {
      onVote(0);
    } else {
      onVote(-1);
    }
  }

return (
    <div className="vote-buttons">
        <button
            type="button"
            className="vote-buttons-arrow vote-buttons-up"
            onClick={voteUp}
            aria-pressed={userVote === 1}
            disabled={disabled}
        >
            ↑
        </button>

        <span className="vote-buttons-score">{score}</span>

        <button
            type="button"
            className="vote-buttons-arrow vote-buttons-down"
            onClick={voteDown}
            aria-pressed={userVote === -1}
            disabled={disabled}
        >
            ↓
        </button>
    </div>
);
}