import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { getMessages, sendMessage, markAsRead } from '../../api/chat.api';
import { useSocket } from '../../hooks/useSocket';
import { useUnread } from '../../hooks/useUnread';
import MessageBubble from './MessageBubble';
import UserCard from '../user/UserCard';

// Add messages to the list without duplicates (a message can arrive twice:
// from our own POST response and from the socket)
function mergeMessages(current, incoming) {
  const seen = new Set(current.map((m) => m._id));
  return [...current, ...incoming.filter((m) => !seen.has(m._id))];
}

// Right column: the messages of one conversation + the send box
export default function ChatWindow({ conversation, userId, onRead }) {
  const socket = useSocket();
  const { refresh: refreshUnread } = useUnread();

  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState('');

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const scrollToBottom = useRef(true);
  const inputRef = useRef(null);

  const conversationId = conversation._id;
  const otherUserId = conversation.otherUser?._id;

  // Tell the server I read this conversation, then update the badges
  const readNow = useCallback(() => {
    markAsRead(conversationId)
      .then(() => {
        refreshUnread();
        onRead?.(conversationId);
      })
      .catch(() => {});
  }, [conversationId, refreshUnread, onRead]);

  // Load the newest page when the conversation changes
  useEffect(() => {
    let ignore = false;

    setLoading(true);
    setError('');
    setMessages([]);

    getMessages(conversationId)
      .then((data) => {
        if (ignore) return;
        scrollToBottom.current = true;
        setMessages(data.messages);
        setHasMore(data.hasMore);
        readNow();
      })
      .catch((err) => {
        if (!ignore) setError(err.message || 'Failed to load messages');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [conversationId, readNow]);

  // New messages in real time
  useEffect(() => {
    if (!socket) return;

    function handleNew(message) {
      if (String(message.conversation) !== String(conversationId)) return;
      scrollToBottom.current = true;
      setMessages((current) => mergeMessages(current, [message]));

      // The conversation is open in front of me, so their message is read right away
      if (String(message.sender) !== String(userId)) readNow();
    }

    // The other user read the conversation: add them to readBy of my messages ("Seen")
    function handleRead({ conversation: readConversation, readerId }) {
      if (String(readConversation) !== String(conversationId)) return;
      if (String(readerId) === String(userId)) return;

      setMessages((current) =>
        current.map((m) =>
          String(m.sender) === String(userId) && !(m.readBy ?? []).includes(readerId)
            ? { ...m, readBy: [...(m.readBy ?? []), readerId] }
            : m
        )
      );
    }

    socket.on('message:new', handleNew);
    socket.on('conversation:read', handleRead);

    return () => {
      socket.off('message:new', handleNew);
      socket.off('conversation:read', handleRead);
    };
  }, [socket, conversationId, userId, readNow]);

  // Keep the newest message in view (not when loading older ones)
  useEffect(() => {
    if (scrollToBottom.current) {
      bottomRef.current?.scrollIntoView({ block: 'end' });
      scrollToBottom.current = false;
    }
  }, [messages]);

  async function loadOlder() {
    if (!messages.length) return;

    setLoadingOlder(true);

    try {
      const data = await getMessages(conversationId, messages[0]._id);
      setMessages((current) => [...data.messages, ...current]);
      setHasMore(data.hasMore);
    } catch (err) {
      toast.error(err.message || 'Failed to load messages');
    } finally {
      setLoadingOlder(false);
    }
  }

  async function handleSend(e) {
    e.preventDefault();

    const value = text.trim();
    if (!value || sending) return;

    // Clear the box right away, so the next message can be typed while this one is sending
    setText('');
    setSending(true);

    try {
      const message = await sendMessage(conversationId, value);
      scrollToBottom.current = true;
      setMessages((current) => mergeMessages(current, [message]));
    } catch (err) {
      toast.error(err.message || 'Failed to send message');
      // Give the failed message back, unless something new was typed meanwhile
      setText((current) => current || value);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  // "Seen" goes under my last message, if the other user has read it
  const lastMine = [...messages].reverse().find((m) => String(m.sender) === String(userId));
  const seen = Boolean(
    lastMine && otherUserId && (lastMine.readBy ?? []).map(String).includes(String(otherUserId))
  );

  return (
    <section className="chat-window">
      <header className="chat-window-header">
        {conversation.otherUser ? <UserCard user={conversation.otherUser} /> : 'u/[deleted]'}
      </header>

      <div className="chat-messages">
        {hasMore && (
          <button type="button" className="chat-older" onClick={loadOlder} disabled={loadingOlder}>
            {loadingOlder ? 'Loading...' : 'Load older messages'}
          </button>
        )}

        {loading && <p className="chat-muted">Loading messages...</p>}

        {error && (
          <p className="chat-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && messages.length === 0 && (
          <p className="chat-muted">Say hi to start the conversation</p>
        )}

        {messages.map((m) => (
          <MessageBubble key={m._id} message={m} isMine={String(m.sender) === String(userId)} />
        ))}

        {seen && <p className="chat-seen">Seen</p>}

        <div ref={bottomRef} />
      </div>

      <form className="chat-send-form" onSubmit={handleSend}>
        <input
          ref={inputRef}
          type="text"
          placeholder="Message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
        />
        <button type="submit" disabled={sending || !text.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
