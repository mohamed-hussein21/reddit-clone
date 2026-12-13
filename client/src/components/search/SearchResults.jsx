import { Link } from 'react-router-dom';
import '../../styles/search.css';

export default function SearchResults({
  communities = [],
  users = [],
  activeTab = 'communities',
}) {
  const isCommunitiesTab = activeTab === 'communities';

  const results = isCommunitiesTab ? communities : users;

  if (results.length === 0) {
    return (
      <div className="search-empty-results">
        <h3>
          {isCommunitiesTab
            ? 'No matching communities'
            : 'No matching users'}
        </h3>

        <p>Try searching with a different keyword.</p>
      </div>
    );
  }

  return (
    <div className="search-results">
      {isCommunitiesTab ? (
        <section className="search-results-section">
          {communities.map((community) => (
            <Link
              key={community._id}
              to={`/r/${community.name}`}
              className="search-result-card"
            >
              {community.icon ? (
                <img
                  src={community.icon}
                  alt={`${community.name} icon`}
                  className="search-result-avatar"
                />
              ) : (
                <div className="search-result-avatar search-community-avatar">
                  r/
                </div>
              )}

              <div className="search-result-info">
                <h3>r/{community.name}</h3>

                {community.type !== 'private' &&
                  community.title && (
                    <p>{community.title}</p>
                  )}

                <div className="search-result-meta">
                  <span>{community.type}</span>

                  {community.type !== 'private' &&
                    community.membersCount !== undefined && (
                      <span>
                        {community.membersCount}{' '}
                        {community.membersCount === 1
                          ? 'member'
                          : 'members'}
                      </span>
                    )}
                </div>
              </div>
            </Link>
          ))}
        </section>
      ) : (
        <section className="search-results-section">
          {users.map((user) => (
            <Link
              key={user._id}
              to={`/user/${user.username}`}
              className="search-result-card"
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={`${user.username} avatar`}
                  className="search-result-avatar"
                />
              ) : (
                <div className="search-result-avatar search-user-avatar">
                  u/
                </div>
              )}

              <div className="search-result-info">
                <h3>u/{user.username}</h3>

                {user.displayName && (
                  <p>{user.displayName}</p>
                )}

                {user.karma !== undefined && (
                  <div className="search-result-meta">
                    <span>{user.karma} karma</span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}