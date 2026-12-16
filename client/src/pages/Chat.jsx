import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { getConversations, startConversation } from '../api/chat.api';
import ConversationList from '../components/chat/ConversationList';
import ChatWindow from '../components/chat/ChatWindow';
import Spinner from '../components/common/Spinner';
import '../styles/chat.css';

// Put a conversation at the top of the list (replacing its old copy)
function moveToTop(list, conversation) {
  return [conversation, ...list.filter((c) => c._id !== conversation._id)];
}

// /chat            -> my conversations
// /chat?with=name  -> opens (or creates) the conversation with that user
export default function Chat() {
  const { user } = useAuth();
  const socket = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const withUser = searchParams.get('with');

  // Latest list for the socket handler (it is registered once, so it cannot read state directly)
  const conversationsRef = useRef(conversations);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  // Load my conversations
  useEffect(() => {
    let ignore = false;

    getConversations()
      .then((list) => {
        // Keep a conversation opened from ?with= meanwhile, if the list does not have it yet
        if (!ignore) {
          setConversations((current) => [
            ...current.filter((c) => !list.some((l) => l._id === c._id)),
            ...list,
          ]);
        }
      })
      .catch((err) => toast.error(err.message || 'Failed to load conversations'))
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // Opened from a profile: /chat?with=username
  useEffect(() => {
    if (!withUser) return;

    let ignore = false;

    startConversation(withUser)
      .then((conversation) => {
        if (ignore) return;
        setConversations((list) => moveToTop(list, conversation));
        setActiveId(conversation._id);
      })
      .catch((err) => toast.error(err.message || 'Could not open the chat'))
      .finally(() => {
        // Clean the url so a refresh does not repeat this
        if (!ignore) setSearchParams({}, { replace: true });
      });

    return () => {
      ignore = true;
    };
  }, [withUser, setSearchParams]);

  // A new message moves its conversation to the top and updates the preview.
  // If it belongs to a conversation we do not have yet, reload the list.
  useEffect(() => {
    if (!socket) return;

    function handleNew(message) {
      const existing = conversationsRef.current.find(
        (c) => String(c._id) === String(message.conversation)
      );

      if (!existing) {
        setReloadKey((k) => k + 1);
        return;
      }

      setConversations((list) =>
        moveToTop(list, {
          ...existing,
          lastMessage: { text: message.text, sender: message.sender, createdAt: message.createdAt },
          lastMessageAt: message.createdAt,
        })
      );
    }

    socket.on('message:new', handleNew);
    return () => socket.off('message:new', handleNew);
  }, [socket]);

  async function handleStart(username) {
    try {
      const conversation = await startConversation(username);
      setConversations((list) => moveToTop(list, conversation));
      setActiveId(conversation._id);
      return true;
    } catch (err) {
      toast.error(err.message || 'Could not start the chat');
      return false;
    }
  }

  if (loading) return <Spinner />;

  const active = conversations.find((c) => c._id === activeId);

  return (
    <div className="chat-page">
      <ConversationList
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onStart={handleStart}
      />

      {active ? (
        <ChatWindow key={active._id} conversation={active} userId={user._id} />
      ) : (
        <section className="chat-window chat-empty">
          <p className="chat-muted">Choose a conversation or start a new one</p>
        </section>
      )}
    </div>
  );
}
