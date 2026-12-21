import { useEffect, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import { search } from '../../api/search.api';
import { imageUrl } from '../../api/users.api';
import UnreadBadge from '../common/UnreadBadge';

// Small round avatar: the user's picture, or the first letter of the username
function ListAvatar({ user }) {
  if (user?.avatar) {
    return <img className="chat-avatar" src={imageUrl(user.avatar)} alt="" />;
  }

  return (
    <span className="chat-avatar chat-avatar-letter" aria-hidden="true">
      {(user?.username?.[0] ?? '?').toUpperCase()}
    </span>
  );
}

// Left column: one search box that
// 1) filters my conversations by username while typing, and
// 2) under them, shows other users (no conversation with me yet) to start a new chat
export default function ConversationList({
  conversations,
  activeId,
  onSelect,
  onStart,
  currentUserId,
}) {
  const [query, setQuery] = useState('');
  const [people, setPeople] = useState(null); // { query, users } from the search API
  const [starting, setStarting] = useState(false);

  const keyword = query.trim().toLowerCase();
  const debouncedKeyword = useDebounce(keyword, 300);

  // 1) My conversations that match (all of them when the box is empty)
  const filtered = keyword
    ? conversations.filter((c) => (c.otherUser?.username ?? '').toLowerCase().includes(keyword))
    : conversations;

  // 2) Search users after the user stops typing
  useEffect(() => {
    if (!debouncedKeyword) return;

    let ignore = false;

    search(debouncedKeyword)
      .then((data) => {
        if (!ignore) setPeople({ query: debouncedKeyword, users: data.users ?? [] });
      })
      .catch(() => {
        if (!ignore) setPeople({ query: debouncedKeyword, users: [] });
      });

    return () => {
      ignore = true;
    };
  }, [debouncedKeyword]);

  // Only users I have no conversation with, and not me
  const chattedWith = new Set(conversations.map((c) => String(c.otherUser?._id)));
  const currentPeople = people?.query === keyword ? people.users : null;
  const newPeople = (currentPeople ?? []).filter(
    (u) => String(u._id) !== String(currentUserId) && !chattedWith.has(String(u._id))
  );

  async function handleStart(username) {
    setStarting(true);
    const ok = await onStart(username);
    setStarting(false);

    if (ok) setQuery('');
  }

  return (
    <aside className="chat-list">
      <div className="chat-search">
        <input
          type="search"
          placeholder="Search people"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={30}
          aria-label="Search people"
        />
      </div>

      {filtered.length === 0 && !keyword && <p className="chat-muted">No conversations yet</p>}

      <ul>
        {filtered.map((c) => (
          <li key={c._id}>
            <button
              type="button"
              className={`chat-list-item ${c._id === activeId ? 'chat-list-item-active' : ''}`}
              onClick={() => onSelect(c._id)}
            >
              <ListAvatar user={c.otherUser} />
              <span className="chat-list-text">
                <strong>u/{c.otherUser?.username ?? '[deleted]'}</strong>
                <span>{c.lastMessage?.text ?? 'No messages yet'}</span>
              </span>
              <UnreadBadge count={c.unreadCount} />
            </button>
          </li>
        ))}
      </ul>

      {keyword && (
        <div className="chat-people">
          <h3>People</h3>

          {currentPeople === null && <p className="chat-muted">Searching...</p>}

          {currentPeople !== null && newPeople.length === 0 && filtered.length === 0 && (
            <p className="chat-muted">No users found</p>
          )}

          <ul>
            {newPeople.map((u) => (
              <li key={u._id}>
                <button
                  type="button"
                  className="chat-list-item"
                  onClick={() => handleStart(u.username)}
                  disabled={starting}
                >
                  <ListAvatar user={u} />
                  <span className="chat-list-text">
                    <strong>u/{u.username}</strong>
                    <span>{u.displayName || 'Start a new chat'}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
