import './VoteButtons.css';
export default function VoteButtons({ score, userVote, onVote, disabled }) {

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
            aria-label="Upvote"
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
            aria-label="Downvote"
            disabled={disabled}
        >
            ↓
        </button>
    </div>
);
}