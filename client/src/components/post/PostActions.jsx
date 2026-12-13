import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BsChatLeft } from 'react-icons/bs';
import { FiShare2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function PostActions({ post, postUrl }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  const resolvedUrl =
    postUrl ??
    (post?.community?.name && post?._id
      ? `/r/${post.community.name}/comments/${post._id}`
      : null);

  const commentsCount = post?.commentsCount ?? 0;
  const commentsLabel = `${commentsCount} ${commentsCount === 1 ? 'Comment' : 'Comments'}`;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleShare() {
    if (!resolvedUrl) {
      toast.error('Post link is unavailable');
      return;
    }

    if (!navigator.clipboard?.writeText) {
      toast.error('Clipboard is not supported in this browser');
      return;
    }

    try {
      const fullUrl = new URL(resolvedUrl, window.location.origin).href;
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success('Link copied to clipboard');

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      toast.error('Failed to copy link');
    }
  }

  return (
    <div className="post-actions">
      {resolvedUrl ? (
        <Link to={resolvedUrl} className="post-action-btn">
          <BsChatLeft aria-hidden="true" />
          <span>{commentsLabel}</span>
        </Link>
      ) : (
        <span className="post-action-btn post-action-static">
          <BsChatLeft aria-hidden="true" />
          <span>{commentsLabel}</span>
        </span>
      )}

      <button type="button" className="post-action-btn" onClick={handleShare}>
        <FiShare2 aria-hidden="true" />
        <span>{copied ? 'Copied' : 'Share'}</span>
      </button>
    </div>
  );
}