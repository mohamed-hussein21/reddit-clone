import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  FiChevronDown,
  FiChevronUp,
  FiHome,
  FiMessageSquare,
  FiPlus,
  FiPlusCircle,
  FiShoppingBag,
  FiTrendingUp,
} from 'react-icons/fi';
import { useUnread } from '../../hooks/useUnread';
import UnreadBadge from '../common/UnreadBadge';
import api from '../../api/axios';
import { handleApiError } from '../../api/auth.api';
import { useAuth } from '../../hooks/useAuth';
import '../../styles/sidebar.css';

const RECENT_STORAGE_KEY = 'reddit_recent_communities';
const MAX_RECENT = 5;

function extractCommunityName(pathname) {
  const match = pathname.match(/^\/r\/([^/]+)/i);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function addRecent(list, name) {
  if (!name) return list;
  return [name, ...list.filter((item) => item.toLowerCase() !== name.toLowerCase())].slice(
    0,
    MAX_RECENT
  );
}

function loadInitialRecents(currentName) {
  let saved = [];
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      saved = parsed.filter((item) => typeof item === 'string' && item.trim());
    }
  } catch {
    saved = [];
  }
  return addRecent(saved, currentName);
}

async function fetchJoinedCommunities() {
  const response = await api.get('/users/me/communities').catch(handleApiError);
  const memberships = Array.isArray(response.data) ? response.data : [];
  return memberships.map((item) => item?.community).filter(Boolean);
}

// Home / Popular links + Recent communities + joined communities list
export default function LeftSidebar() {
  const { user } = useAuth();
  const { count: unreadCount } = useUnread();
  const location = useLocation();
  const currentCommunityName = extractCommunityName(location.pathname);

  const [communitiesState, setCommunitiesState] = useState({ userId: null, list: [] });
  const [recentNames, setRecentNames] = useState(() => loadInitialRecents(currentCommunityName));
  const [prevCommunityName, setPrevCommunityName] = useState(currentCommunityName);
  const [openSections, setOpenSections] = useState({
    feeds: true,
    actions: true,
    recent: true,
    communities: true,
  });

  if (currentCommunityName !== prevCommunityName) {
    setPrevCommunityName(currentCommunityName);
    if (currentCommunityName) {
      setRecentNames((prev) => addRecent(prev, currentCommunityName));
    }
  }

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentNames));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [recentNames]);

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

  function toggleSection(key) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <aside className="left-sidebar" aria-label="Main navigation">
      <nav className="left-sidebar-nav">
        <div className="left-sidebar-section">
          <button
            type="button"
            className="left-sidebar-heading-btn"
            onClick={() => toggleSection('feeds')}
            aria-expanded={openSections.feeds}
          >
            <span>Feeds</span>
            {openSections.feeds ? (
              <FiChevronUp aria-hidden="true" />
            ) : (
              <FiChevronDown aria-hidden="true" />
            )}
          </button>

          {openSections.feeds && (
            <>
              <NavLink to="/" end className="left-sidebar-link">
                <FiHome aria-hidden="true" />
                <span>Home</span>
              </NavLink>

              <NavLink to="/popular" className="left-sidebar-link">
                <FiTrendingUp aria-hidden="true" />
                <span>Popular</span>
              </NavLink>
            </>
          )}
        </div>

        <div className="left-sidebar-section">
          <button
            type="button"
            className="left-sidebar-heading-btn"
            onClick={() => toggleSection('actions')}
            aria-expanded={openSections.actions}
          >
            <span>Actions</span>
            {openSections.actions ? (
              <FiChevronUp aria-hidden="true" />
            ) : (
              <FiChevronDown aria-hidden="true" />
            )}
          </button>

          {openSections.actions && (
            <>
              <NavLink to="/marketplace" className="left-sidebar-link">
                <FiShoppingBag aria-hidden="true" />
                <span>Marketplace</span>
              </NavLink>

              {user && (
                <>
                  <NavLink to="/submit" className="left-sidebar-link">
                    <FiPlusCircle aria-hidden="true" />
                    <span>Create Post</span>
                  </NavLink>

                  <NavLink to="/chat" className="left-sidebar-link">
                    <FiMessageSquare aria-hidden="true" />
                    <span>Chat</span>
                    <UnreadBadge count={unreadCount} />
                  </NavLink>
                </>
              )}
            </>
          )}
        </div>

        {recentNames.length > 0 && (
          <div className="left-sidebar-section">
            <button
              type="button"
              className="left-sidebar-heading-btn"
              onClick={() => toggleSection('recent')}
              aria-expanded={openSections.recent}
            >
              <span>Recent</span>
              {openSections.recent ? (
                <FiChevronUp aria-hidden="true" />
              ) : (
                <FiChevronDown aria-hidden="true" />
              )}
            </button>

            {openSections.recent &&
              recentNames.map((name) => {
                const matched = communities.find(
                  (c) => c.name?.toLowerCase() === name.toLowerCase()
                );

                return (
                  <NavLink key={name} to={`/r/${name}`} className="left-sidebar-link">
                    {matched?.icon ? (
                      <img
                        src={matched.icon}
                        alt=""
                        className="left-sidebar-community-icon"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="left-sidebar-community-badge" aria-hidden="true">
                        r/
                      </span>
                    )}
                    <span className="left-sidebar-community-name">r/{name}</span>
                  </NavLink>
                );
              })}
          </div>
        )}

        <div className="left-sidebar-section">
          <button
            type="button"
            className="left-sidebar-heading-btn"
            onClick={() => toggleSection('communities')}
            aria-expanded={openSections.communities}
          >
            <span>Communities</span>
            {openSections.communities ? (
              <FiChevronUp aria-hidden="true" />
            ) : (
              <FiChevronDown aria-hidden="true" />
            )}
          </button>

          {openSections.communities &&
            (user ? (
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
            ))}
        </div>
      </nav>
    </aside>
  );
}