import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FiHome, FiMessageSquare, FiPlus, FiPlusCircle, FiTrendingUp } from 'react-icons/fi';
import api from '../../api/axios';
import { handleApiError } from '../../api/auth.api';
import { useAuth } from '../../hooks/useAuth';
import '../../styles/sidebar.css';

async function fetchJoinedCommunities() {
  const response = await api.get('/users/me/communities').catch(handleApiError);
  const memberships = Array.isArray(response.data) ? response.data : [];
  return memberships.map((item) => item?.community).filter(Boolean);
}

// Home / Popular links + joined communities list
export default function LeftSidebar() {
  const { user } = useAuth();
  const [communitiesState, setCommunitiesState] = useState({ userId: null, list: [] });

  const userId = user?._id || null;

  useEffect(() => {
    if (!userId) return;

    let ignore = false;

    fetchJoinedCommunities()
      .then((list) => {
        if (!ignore) setCommunitiesState({ userId, list });
      })
      .catch(() => {
        if (!ignore) setCommunitiesState({ userId, list: [] });
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  const loadingCommunities = Boolean(userId && communitiesState.userId !== userId);
  const communities = userId && communitiesState.userId === userId ? communitiesState.list : [];

  return (
    <aside className="left-sidebar" aria-label="Main navigation">
      <nav className="left-sidebar-nav">
        <div className="left-sidebar-section">
          <p className="left-sidebar-heading">Feeds</p>

          <NavLink to="/" end className="left-sidebar-link">
            <FiHome aria-hidden="true" />
            <span>Home</span>
          </NavLink>

          <NavLink to="/popular" className="left-sidebar-link">
            <FiTrendingUp aria-hidden="true" />
            <span>Popular</span>
          </NavLink>
        </div>

        {user && (
          <div className="left-sidebar-section">
            <p className="left-sidebar-heading">Actions</p>

            <NavLink to="/submit" className="left-sidebar-link">
              <FiPlusCircle aria-hidden="true" />
              <span>Create Post</span>
            </NavLink>

            <NavLink to="/chat" className="left-sidebar-link">
              <FiMessageSquare aria-hidden="true" />
              <span>Chat</span>
            </NavLink>
          </div>
        )}

        <div className="left-sidebar-section">
          <p className="left-sidebar-heading">Communities</p>

          {user ? (
            <>
              <NavLink to="/communities/create" className="left-sidebar-link">
                <FiPlus aria-hidden="true" />
                <span>Create Community</span>
              </NavLink>

              {loadingCommunities && <p className="left-sidebar-note">Loading...</p>}

              {!loadingCommunities && communities.length === 0 && (
                <p className="left-sidebar-note">No joined communities yet</p>
              )}

              {communities.map((community) => (
                <NavLink
                  key={community._id}
                  to={`/r/${community.name}`}
                  className="left-sidebar-link"
                >
                  {community.icon ? (
                    <img
                      src={community.icon}
                      alt=""
                      className="left-sidebar-community-icon"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="left-sidebar-community-badge" aria-hidden="true">
                      r/
                    </span>
                  )}
                  <span className="left-sidebar-community-name">r/{community.name}</span>
                </NavLink>
              ))}
            </>
          ) : (
            <p className="left-sidebar-note">
              <Link to="/login" className="left-sidebar-login-link">
                Log in
              </Link>{' '}
              to see your communities.
            </p>
          )}
        </div>
      </nav>
    </aside>
  );
}