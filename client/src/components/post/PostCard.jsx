import { Link, useNavigate } from 'react-router-dom';
import { FiExternalLink } from 'react-icons/fi';
import { useVote } from '../../hooks/useVote';
import { formatTime } from '../../utils/formatTime';
import VoteButtons from './VoteButtons';
import PostActions from './PostActions';

function getSafeExternalUrl(rawUrl) {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export default function PostCard({ post }) {
  const navigate = useNavigate();
  const { score, userVote, onVote, disabled, error } = useVote(post?._id, 'Post');

  if (!post) return null;

  const communityName = post.community?.name;
  const authorUsername = post.author?.username;
  const postUrl =
    communityName && post._id ? `/r/${communityName}/comments/${post._id}` : null;
  const safeExternalUrl =
    post.type === 'link' || post.type === 'image_link' ? getSafeExternalUrl(post.url) : null;

  function handleCardClick(e) {
    if (!postUrl) return;
    if (e.target.closest('a, button, input, textarea, select, [role="button"]')) return;
    if (window.getSelection()?.toString()) return;
    navigate(postUrl);
  }

  return (
    <article
      className={postUrl ? 'post-card post-card-clickable' : 'post-card'}
      onClick={handleCardClick}
    >
      <div className="post-card-votes">
        <VoteButtons
          score={score ?? post.score ?? 0}
          userVote={userVote}
          onVote={onVote}
          disabled={disabled}
        />
        {error && (
          <small className="post-card-vote-error" role="alert">
            {error.message}
          </small>
        )}
      </div>

      <div className="post-card-content">
        <header className="post-card-meta">
          {communityName ? (
            <Link to={`/r/${communityName}`} className="post-card-community">
              r/{communityName}
            </Link>
          ) : (
            <span className="post-card-community">r/unknown</span>
          )}

          <span> • Posted by </span>

          {authorUsername ? (
            <Link to={`/user/${authorUsername}`} className="post-card-author">
              u/{authorUsername}
            </Link>
          ) : (
            <span>[deleted]</span>
          )}

          {post.createdAt && (
            <>
              <span> • </span>
              <time dateTime={post.createdAt}>{formatTime(post.createdAt)}</time>
            </>
          )}

          {post.isEdited && <span> • edited</span>}
        </header>

        {postUrl ? (
          <Link to={postUrl} className="post-card-title-link">
            <h3 className="post-card-title">{post.title}</h3>
          </Link>
        ) : (
          <h3 className="post-card-title">{post.title}</h3>
        )}

        {safeExternalUrl && (
          <a
            href={safeExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="post-card-link"
          >
            <span className="post-card-link-text">{safeExternalUrl}</span>
            <FiExternalLink aria-hidden="true" />
          </a>
        )}

        {post.image && (
          <div className="post-card-media">
            {postUrl ? (
              <Link to={postUrl}>
                <img
                  src={post.image}
                  alt={post.title || 'Post image'}
                  className="post-card-image"
                  loading="lazy"
                />
              </Link>
            ) : (
              <img
                src={post.image}
                alt={post.title || 'Post image'}
                className="post-card-image"
                loading="lazy"
              />
            )}
          </div>
        )}

        {post.body && <p className="post-card-body">{post.body}</p>}

        <PostActions post={post} postUrl={postUrl} />
      </div>
    </article>
  );
}