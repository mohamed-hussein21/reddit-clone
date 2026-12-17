import '../../styles/badge.css';

// Red circle with a number; renders nothing when the count is 0
export default function UnreadBadge({ count }) {
  if (!count) return null;

  return (
    <span className="unread-badge" aria-label={`${count} unread messages`}>
      {count > 99 ? '99+' : count}
    </span>
  );
}
