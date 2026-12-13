import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getCommunityByName } from '../api/communities.api';
import CommunityHeader from '../components/community/CommunityHeader';
import JoinButton from '../components/community/JoinButton';
import CommunityAbout from '../components/community/CommunityAbout';
import JoinRequestsPanel from '../components/community/JoinRequestsPanel';
import ModeratorsPanel from '../components/moderation/ModeratorsPanel';
import PostList from '../components/post/PostList';
import Spinner from '../components/common/Spinner';
import '../styles/feed.css';
import '../styles/community.css';

export default function Community() {
  const { name } = useParams();
  const { user, loading: authLoading } = useAuth();

  const userId = user?._id || null;
  const pageKey = `${name}:${userId}`;

  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const community = result?.key === pageKey ? result.community : null;

  const currentError = error?.key === pageKey ? error.message : '';

  useEffect(() => {
    if (authLoading) return;

    let ignore = false;

    getCommunityByName(name)
      .then((data) => {
        if (!ignore) {
          setResult({
            key: pageKey,
            community: data,
          });
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setResult(null);
          setError({
            key: pageKey,
            message: err.message || 'Failed to load community.',
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [name, userId, authLoading, pageKey]);

  const refreshCommunity = async () => {
    try {
      const data = await getCommunityByName(name);

      setResult({
        key: pageKey,
        community: data,
      });

      setError(null);
    } catch (err) {
      setResult(null);

      setError({
        key: pageKey,
        message: 'Failed to refresh community. Please reload the page.',
      });

      throw err;
    }
  };

  if (authLoading) {
    return <Spinner />;
  }

  if (currentError) {
    return (
      <div className="community-page-error" role="alert">
        {currentError}
      </div>
    );
  }

  if (!community) {
    return <Spinner />;
  }

  return (
    <div className="community-page">
      <CommunityHeader community={community}>
        <JoinButton key={pageKey} community={community} onMembershipChange={refreshCommunity} />
      </CommunityHeader>

      {community.hasAccess === true ? (
        <>
          {community.membershipRole === 'moderator' && (
            <section className="community-mod-tools">
              <h2>Mod Tools</h2>

              {community.type === 'private' && (
                <JoinRequestsPanel
                  key={pageKey}
                  communityId={community._id}
                  onMembershipChange={refreshCommunity}
                />
              )}

              <ModeratorsPanel
                key={pageKey}
                communityId={community._id}
                creatorId={community.creator}
                onOwnershipChange={refreshCommunity}
              />
            </section>
          )}

          <div className="feed-page">
            <div className="feed-main">
              <PostList
                key={pageKey}
                type="community"
                communityName={community.name}
                emptyMessage="No posts in this community yet"
              />
            </div>

            <CommunityAbout key={pageKey} community={community} />
          </div>
        </>
      ) : (
        <div className="community-private-message">
          <h2>This community is private</h2>

          <p>You must be an approved member to view this community.</p>

          {community.hasPendingRequest && (
            <p>Your join request is waiting for moderator approval.</p>
          )}
        </div>
      )}
    </div>
  );
}
