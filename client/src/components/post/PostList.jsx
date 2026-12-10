import { Link, useSearchParams } from 'react-router-dom';
import { BsChatLeft } from 'react-icons/bs';
import { useVote } from '../../hooks/useVote'; //  hook el mas2ol 3an el voting
import VoteButtons from './VoteButtons'; // el component bta3 el voting buttons
import { useInfinitePosts } from '../../hooks/useInfinitePosts';
import { SORT_OPTIONS } from '../../utils/constants';
import { formatTime } from '../../utils/formatTime';
import SortBar from './SortBar';
import InfiniteScroll from '../common/InfiniteScroll';
import Spinner from '../common/Spinner';
import EmptyState from '../common/EmptyState';
import '../../styles/feed.css';

// TEMPORARY card until Omar's <PostCard /> is ready.
// When it is ready: delete this function, import PostCard,
// and replace <PostPreview post={post} /> with <PostCard post={post} />
function PostPreview({ post }) {

  // score wel vote wel function el bt3del el vote mn el hook
  const { score, userVote, onVote, disabled, error } =
    useVote(post._id, 'Post'); // bnpass el id bta3 el post w no3 el target

  return (
    <article className="post-preview">
      <div className="post-preview-score">

       
        <VoteButtons
          score={score ?? post.score} 
          userVote={userVote} 
          onVote={onVote} 
          disabled={disabled} 
        />
        {error && <small>{error.message}</small>}

      </div>

      <div className="post-preview-content">
        <p className="post-preview-meta">
          <Link to={`/r/${post.community?.name}`} className="post-preview-community">
            r/{post.community?.name}
          </Link>
          {' • Posted by '}
          <Link to={`/user/${post.author?.username}`}>u/{post.author?.username}</Link>
          {' • '}
          {formatTime(post.createdAt)}
        </p>

        <Link to={`/r/${post.community?.name}/comments/${post._id}`}>
          <h3 className="post-preview-title">{post.title}</h3>
        </Link>

        <p className="post-preview-comments">
          <BsChatLeft /> {post.commentsCount} comments
        </p>
      </div>
    </article>
  );
}

// The feed: sort buttons + posts + infinite scroll.
// type: 'home' | 'popular' | 'community'  (communityName is needed for 'community')
export default function PostList({ type, communityName, emptyMessage = 'No posts yet' }) {
  // Keep the sort in the URL (?sort=top) so refresh / sharing keeps it
  const [searchParams, setSearchParams] = useSearchParams();
  const sort = SORT_OPTIONS.includes(searchParams.get('sort')) ? searchParams.get('sort') : 'new';

  const { posts, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfinitePosts({ type, communityName, sort });

  const changeSort = (value) => {
    setSearchParams(value === 'new' ? {} : { sort: value });
  };

  return (
    <section className="post-list">
      <SortBar sort={sort} onChange={changeSort} />

      {isLoading && <Spinner />}

      {isError && <p className="feed-status feed-error">{error.message}</p>}

      {!isLoading && !isError && posts.length === 0 && <EmptyState message={emptyMessage} />}

      <InfiniteScroll
        onLoadMore={fetchNextPage}
        hasMore={Boolean(hasNextPage)}
        loading={isFetchingNextPage}
      >
        {posts.map((post) => (
          <PostPreview key={post._id} post={post} />
        ))}
      </InfiniteScroll>

      {isFetchingNextPage && <Spinner />}

      {!hasNextPage && posts.length > 0 && (
        <p className="feed-status">You have reached the end </p>
      )}
    </section>
  );
}