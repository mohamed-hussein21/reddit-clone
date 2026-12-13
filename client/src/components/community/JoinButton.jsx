import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import {
  joinCommunity,
  leaveCommunity,
} from '../../api/communities.api.js';
import '../../styles/community.css';

export default function JoinButton({
  community,
  onMembershipChange,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isOwner =
    user && String(user._id) === String(community.creator);

  const isMember = community.isMember;
  const isPending = community.hasPendingRequest;
  const isPrivate = community.type === 'private';

  let buttonText = 'Join';

  if (isOwner) {
    buttonText = 'Owner';
  } else if (isMember) {
    buttonText = 'Joined';
  } else if (isPending) {
    buttonText = 'Request Pending';
  } else if (isPrivate) {
    buttonText = 'Request to Join';
  }

  const handleClick = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (isOwner || isPending || loading) {
      return;
    }

    if (isMember) {
      const confirmed = window.confirm(
        `Are you sure you want to leave r/${community.name}?`
      );

      if (!confirmed) return;
    }

    setLoading(true);
    setError('');

    try {
      if (isMember) {
        await leaveCommunity(community.name);
      } else {
        await joinCommunity(community.name);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Something went wrong. Please try again.'
      );
      setLoading(false);
      return;
    }

    try {
      await onMembershipChange();
    } catch {
      setError(
        'Membership updated. Please refresh the page.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="community-join-container">
      <button
        type="button"
        className={`community-join-button ${
          isMember ? 'community-joined-button' : ''
        }`}
        onClick={handleClick}
        disabled={loading || isOwner || isPending}
      >
        {loading ? 'Please wait...' : buttonText}
      </button>

      {error && (
        <p className="community-join-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}