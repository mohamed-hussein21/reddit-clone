import { useEffect, useState } from 'react';
import {
  getPendingJoinRequests,
  reviewJoinRequest,
} from '../../api/communities.api.js';
import '../../styles/community.css';

export default function JoinRequestsPanel({
  communityId,
  onMembershipChange,
}) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    let ignore = false;

    const loadRequests = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await getPendingJoinRequests(communityId);

        if (!ignore) {
          setRequests(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.message ||
            'Failed to load join requests'
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadRequests();

    return () => {
      ignore = true;
    };
  }, [communityId]);

  const handleReview = async (requestId, status) => {
    setProcessing(requestId);
    setError('');

    try {
      await reviewJoinRequest(communityId, requestId, status);

      setRequests((previous) =>
        previous.filter((request) => request._id !== requestId)
      );
    } catch (err) {
      setError(
        err.message ||
        'Failed to review join request'
      );
      setProcessing(null);
      return;
    }

    try {
      if (status === 'approved') {
        await onMembershipChange?.();
      }
    } catch {
      setError('Request approved, but community refresh failed.');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <section className="join-requests-panel">
      <h3>Join Requests</h3>

      {loading && <p>Loading join requests...</p>}

      {error && (
        <p className="community-form-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && requests.length === 0 && (
        <p className="join-requests-empty">
          No pending join requests.
        </p>
      )}

      {!loading && requests.map((request) => (
        <div className="join-request-item" key={request._id}>
          <div className="join-request-info">
            <strong>u/{request.user?.username || 'Unknown'}</strong>

            <span>
              {new Date(request.createdAt).toLocaleDateString()}
            </span>
          </div>

          <div className="join-request-actions">
            <button
              type="button"
              className="join-request-approve"
              disabled={processing !== null}
              onClick={() => handleReview(request._id, 'approved')}
            >
              Approve
            </button>

            <button
              type="button"
              className="join-request-reject"
              disabled={processing !== null}
              onClick={() => handleReview(request._id, 'rejected')}
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}