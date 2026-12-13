import '../../styles/community.css';

export default function CommunityHeader({ community, children }) {
  return (
    <header className="community-header">
      <div className="community-banner">
        {community.banner && (
          <img
            src={community.banner}
            alt={`${community.name} banner`}
          />
        )}
      </div>

      <div className="community-header-content">
        <div className="community-header-info">
          {community.icon ? (
            <img
              src={community.icon}
              alt={`${community.name} icon`}
              className="community-header-icon"
            />
          ) : (
            <div className="community-header-icon community-default-icon">
              r/
            </div>
          )}

          <div className="community-header-details">
            <h1>r/{community.name}</h1>

            {community.hasAccess && community.title && (
              <p className="community-header-title">
                {community.title}
              </p>
            )}

            <span className="community-type-label">
              {community.type}
            </span>
          </div>
        </div>

        <div className="community-header-actions">
          {children}
        </div>
      </div>
    </header>
  );
}