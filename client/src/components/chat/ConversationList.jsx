import { useState } from 'react';

// Left column: start a chat by username + my conversations
export default function ConversationList({ conversations, activeId, onSelect, onStart }) {
  const [username, setUsername] = useState('');
  const [starting, setStarting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    const name = username.trim();
    if (!name) return;

    setStarting(true);
    const ok = await onStart(name);
    setStarting(false);

    if (ok) setUsername('');
  }

  return (
    <aside className="chat-list">
      <form className="chat-new-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Start a chat by username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={30}
          disabled={starting}
        />
        <button type="submit" disabled={starting || !username.trim()}>
          Chat
        </button>
      </form>

      {conversations.length === 0 && <p className="chat-muted">No conversations yet</p>}

      <ul>
        {conversations.map((c) => (
          <li key={c._id}>
            <button
              type="button"
              className={`chat-list-item ${c._id === activeId ? 'chat-list-item-active' : ''}`}
              onClick={() => onSelect(c._id)}
            >
              <strong>u/{c.otherUser?.username ?? '[deleted]'}</strong>
              <span>{c.lastMessage?.text ?? 'No messages yet'}</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
