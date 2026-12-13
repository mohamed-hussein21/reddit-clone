import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { useDebounce } from '../../hooks/useDebounce';
import { getProfile } from '../../api/users.api';
import {
  getModerators,
  addModerator,
  removeModerator,
  transferOwnership,
  searchMembers,
} from '../../api/moderation.api';
import ConfirmDialog from '../common/ConfirmDialog';
import '../../styles/moderation.css';

// Moderators list for Mod Tools.
// Only the owner manages the moderator team (add, remove, transfer ownership).
export default function ModeratorsPanel({ communityId, creatorId, onOwnershipChange }) {
  const { user } = useAuth();

  const [moderators, setModerators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [username, setUsername] = useState('');
  const [adding, setAdding] = useState(false);

  // Member suggestions while typing (saved with the query they belong to)
  const [suggestions, setSuggestions] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const addBoxRef = useRef(null);

  const trimmedUsername = username.trim();
  const debouncedUsername = useDebounce(trimmedUsername, 300);

  const currentSuggestions = suggestions?.query === trimmedUsername ? suggestions.list : null;

  // { type: 'remove' | 'transfer', mod } or null
  const [pending, setPending] = useState(null);

  const isOwner = Boolean(user && String(creatorId) === String(user._id));

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    setError('');

    getModerators(communityId)
      .then((list) => {
        if (!ignore) setModerators(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!ignore) setError(err.message || 'Failed to load moderators');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [communityId, reloadKey]);

  // Fetch matching members after the user stops typing
  useEffect(() => {
    if (!debouncedUsername) return;

    let ignore = false;

    searchMembers(communityId, debouncedUsername)
      .then((list) => {
        if (!ignore) setSuggestions({ query: debouncedUsername, list });
      })
      .catch(() => {
        if (!ignore) setSuggestions({ query: debouncedUsername, list: [] });
      });

    return () => {
      ignore = true;
    };
  }, [communityId, debouncedUsername, reloadKey]);

  // Close the suggestions when clicking outside the add box
  useEffect(() => {
    function handleOutsideClick(event) {
      if (!addBoxRef.current?.contains(event.target)) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleSelect(member) {
    setUsername(member.username);
    setShowSuggestions(false);
  }

  async function handleAdd(e) {
    e.preventDefault();

    const name = username.trim();
    if (!name) return;

    setAdding(true);

    try {
      // The API needs the user id, so look the user up by username first
      const profile = await getProfile(name);
      await addModerator(communityId, profile._id);

      toast.success(`u/${profile.username} is now a moderator`);
      setUsername('');
      setShowSuggestions(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error(err.message || 'Failed to add moderator');
    } finally {
      setAdding(false);
    }
  }

  async function handleConfirm() {
    const action = pending;
    setPending(null);

    try {
      if (action.type === 'remove') {
        await removeModerator(communityId, action.mod._id);
        toast.success(`u/${action.mod.username} is no longer a moderator`);
        setReloadKey((k) => k + 1);
      } else {
        await transferOwnership(communityId, action.mod._id);
        toast.success(`u/${action.mod.username} is now the owner`);
        await onOwnershipChange?.();
        setReloadKey((k) => k + 1);
      }
    } catch (err) {
      toast.error(err.message || 'Action failed');
    }
  }

  return (
    <section className="mod-panel">
      <h3>Moderators</h3>

      {loading && <p className="mod-panel-muted">Loading moderators...</p>}

      {error && (
        <p className="mod-panel-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <ul className="mod-list">
          {moderators.map((mod) => {
            const modIsOwner = String(mod._id) === String(creatorId);

            return (
              <li key={mod._id} className="mod-item">
                <div className="mod-item-info">
                  <Link to={`/user/${mod.username}`}>u/{mod.username}</Link>
                  {modIsOwner && <span className="mod-badge">Owner</span>}
                </div>

                {isOwner && !modIsOwner && (
                  <div className="mod-item-actions">
                    <button
                      type="button"
                      className="mod-btn"
                      onClick={() => setPending({ type: 'transfer', mod })}
                    >
                      Make owner
                    </button>
                    <button
                      type="button"
                      className="mod-btn mod-btn-danger"
                      onClick={() => setPending({ type: 'remove', mod })}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {isOwner && (
        <div className="mod-add-box" ref={addBoxRef}>
          <form className="mod-add-form" onSubmit={handleAdd}>
            <input
              type="text"
              placeholder="Add moderator by username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setShowSuggestions(false);
              }}
              disabled={adding}
              maxLength={30}
              autoComplete="off"
            />
            <button type="submit" className="mod-btn" disabled={adding || !trimmedUsername}>
              {adding ? 'Adding...' : 'Add moderator'}
            </button>
          </form>

          {showSuggestions && trimmedUsername && (
            <ul className="mod-suggestions">
              {currentSuggestions === null && (
                <li className="mod-suggestion-status">Searching...</li>
              )}

              {currentSuggestions?.length === 0 && (
                <li className="mod-suggestion-status">No members found</li>
              )}

              {currentSuggestions?.map((member) => (
                <li key={member._id}>
                  <button
                    type="button"
                    className="mod-suggestion"
                    onClick={() => handleSelect(member)}
                  >
                    <span>u/{member.username}</span>
                    {member.displayName && <small>{member.displayName}</small>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <ConfirmDialog
        open={pending !== null}
        title={pending?.type === 'transfer' ? 'Transfer ownership?' : 'Remove moderator?'}
        message={
          pending?.type === 'transfer'
            ? `u/${pending?.mod.username} will become the owner. You will stay a moderator but lose owner permissions.`
            : `u/${pending?.mod.username} will become a regular member.`
        }
        confirmLabel={pending?.type === 'transfer' ? 'Transfer' : 'Remove'}
        onConfirm={handleConfirm}
        onCancel={() => setPending(null)}
      />
    </section>
  );
}
