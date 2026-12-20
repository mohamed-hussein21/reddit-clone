import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiEdit2, FiExternalLink, FiShield, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useVote } from '../hooks/useVote';
import { deletePost, getPostById, updatePost } from '../api/posts.api';
import { getModerators, removePost } from '../api/moderation.api';
import { formatTime } from '../utils/formatTime';
import VoteButtons from '../components/post/VoteButtons';
import PostActions from '../components/post/PostActions';
import PostForm from '../components/post/PostForm';
import AISummary from '../components/post/AISummary';
import CommentSection from '../components/comment/CommentSection';
import RightSidebar from '../components/layout/RightSidebar';
import Spinner from '../components/common/Spinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import '../styles/feed.css';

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

export default function PostDetails() {
  const { name, postId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [postState, setPostState] = useState({ id: null, post: null, error: '' });
  const [modsState, setModsState] = useState({ communityId: null, list: [] });
  const [editingPostId, setEditingPostId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // null | 'delete' | 'remove'

  const loading = postState.id !== postId;
  const post = loading ? null : postState.post;
  const error = loading ? '' : postState.error;
  const isEditing = Boolean(post && editingPostId === post._id);

  const { score, userVote, onVote, disabled, error: voteError } = useVote(post?._id, 'Post');

  useEffect(() => {
    let ignore = false;

    getPostById(postId)
      .then((data) => {
        if (!ignore) setPostState({ id: postId, post: data, error: '' });
      })
      .catch((err) => {
        if (!ignore) {
          setPostState({ id: postId, post: null, error: err.message || 'Failed to load post' });
        }
      });

    return () => {
      ignore = true;
    };
  }, [postId]);

  const communityId = post?.community?._id;

  useEffect(() => {
    if (!communityId) return;

    let ignore = false;

    getModerators(communityId)
      .then((list) => {
        if (!ignore) setModsState({ communityId, list: Array.isArray(list) ? list : [] });
      })
      .catch(() => {
        if (!ignore) setModsState({ communityId, list: [] });
      });

    return () => {
      ignore = true;
    };
  }, [communityId]);

  if (loading) {
    return (
      <div className="feed-page">
        <div className="feed-main">
          <Spinner />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="feed-page">
        <div className="feed-main">
          <div className="post-details-error-box">
            <p className="feed-error">{error || 'Post not found'}</p>
            <Link to={name ? `/r/${name}` : '/'} className="post-details-back">
              <FiArrowLeft aria-hidden="true" />
              <span>{name ? `Back to r/${name}` : 'Back to Home'}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const communityName = post.community?.name || name;
  const authorUsername = post.author?.username;
  const postUrl = communityName ? `/r/${communityName}/comments/${post._id}` : null;
  const safeExternalUrl =
    post.type === 'link' || post.type === 'image_link' ? getSafeExternalUrl(post.url) : null;

  const moderators = modsState.communityId === communityId ? modsState.list : [];
  const isOwner = Boolean(user && post.author?._id === user._id);
  const isModerator = Boolean(user && moderators.some((mod) => mod._id === user._id));

  async function handleUpdate(formData) {
    const updated = await updatePost(post._id, formData);
    setPostState({
      id: postId,
      post: {
        ...post,
        ...updated,
        author: post.author,
        community: post.community,
      },
      error: '',
    });
    setEditingPostId(null);
    toast.success('Post updated');
  }

  async function handleConfirm() {
    const action = confirmAction;
    setConfirmAction(null);

    try {
      if (action === 'delete') {
        await deletePost(post._id);
        toast.success('Post deleted');
      } else if (action === 'remove') {
        await removePost(post.community._id, post._id);
        toast.success('Post removed');
      }

      navigate(communityName ? `/r/${communityName}` : '/');
    } catch (err) {
      toast.error(err.message || 'Action failed');
    }
  }

  return (
    <div className="feed-page">
      <div className="feed-main">
        <Link to={communityName ? `/r/${communityName}` : '/'} className="post-details-back">
          <FiArrowLeft aria-hidden="true" />
          <span>{communityName ? `Back to r/${communityName}` : 'Back to Home'}</span>
        </Link>

        <article className="post-details-card">
          <div className="post-card-votes">
            <VoteButtons
              score={score ?? post.score ?? 0}
              userVote={userVote}
              onVote={onVote}
              disabled={disabled}
            />
            {voteError && (
              <small className="post-card-vote-error" role="alert">
                {voteError.message}
              </small>
            )}
          </div>

          <div className="post-details-content">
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

            {isEditing ? (
              <div style={{ marginTop: '12px' }}>
                <PostForm
                  initialValues={post}
                  onSubmit={handleUpdate}
                  submitLabel="Save changes"
                  onCancel={() => setEditingPostId(null)}
                />
              </div>
            ) : (
              <>
                <h1 className="post-details-title">{post.title}</h1>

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
                  <div className="post-details-media">
                    <img
                      src={post.image}
                      alt={post.title || 'Post image'}
                      className="post-details-image"
                    />
                  </div>
                )}

                {post.body && <p className="post-details-body">{post.body}</p>}

                <AISummary postId={post._id} />

                <div className="post-details-footer">
                  <PostActions post={post} postUrl={postUrl} />

                  {(isOwner || isModerator) && (
                    <div className="post-details-manage">
                      {isOwner && (
                        <>
                          <button
                            type="button"
                            className="post-action-btn"
                            onClick={() => setEditingPostId(post._id)}
                          >
                            <FiEdit2 aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            className="post-action-btn post-action-danger"
                            onClick={() => setConfirmAction('delete')}
                          >
                            <FiTrash2 aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </>
                      )}

                      {isModerator && (
                        <button
                          type="button"
                          className="post-action-btn post-action-danger"
                          onClick={() => setConfirmAction('remove')}
                        >
                          <FiShield aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </article>

        <CommentSection postId={post._id} communityId={post.community?._id} />
      </div>

      <RightSidebar community={post.community} />

      <ConfirmDialog
        open={confirmAction !== null}
        title={confirmAction === 'remove' ? 'Remove post?' : 'Delete post?'}
        message={
          confirmAction === 'remove'
            ? 'This post will be removed from the community as a moderator action.'
            : 'This action cannot be undone. Are you sure you want to delete your post?'
        }
        confirmLabel={confirmAction === 'remove' ? 'Remove' : 'Delete'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}