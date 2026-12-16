import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { getMessages, sendMessage } from '../../api/chat.api';
import { useSocket } from '../../hooks/useSocket';
import MessageBubble from './MessageBubble';

// Add messages to the list without duplicates (a message can arrive twice:
// from our own POST response and from the socket)
function mergeMessages(current, incoming) {
  const seen = new Set(current.map((m) => m._id));
  return [...current, ...incoming.filter((m) => !seen.has(m._id))];
}

// Right column: the messages of one conversation + the send box
export default function ChatWindow({ conversation, userId }) {
  const socket = useSocket();

  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState('');

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const scrollToBottom = useRef(true);

  const conversationId = conversation._id;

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
  }, [conversationId]);

  // New messages in real time
  useEffect(() => {
    if (!socket) return;

    function handleNew(message) {
      if (String(message.conversation) !== String(conversationId)) return;
      scrollToBottom.current = true;
      setMessages((current) => mergeMessages(current, [message]));
    }

    socket.on('message:new', handleNew);
    return () => socket.off('message:new', handleNew);
  }, [socket, conversationId]);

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
    if (!value) return;

    setSending(true);

    try {
      const message = await sendMessage(conversationId, value);
      scrollToBottom.current = true;
      setMessages((current) => mergeMessages(current, [message]));
      setText('');
    } catch (err) {
      toast.error(err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="chat-window">
      <header className="chat-window-header">
        u/{conversation.otherUser?.username ?? '[deleted]'}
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

        <div ref={bottomRef} />
      </div>

      <form className="chat-send-form" onSubmit={handleSend}>
        <input
          type="text"
          placeholder="Message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          disabled={sending}
        />
        <button type="submit" disabled={sending || !text.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
