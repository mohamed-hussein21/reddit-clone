import { useSearchParams } from 'react-router-dom';
import { useInfinitePosts } from '../../hooks/useInfinitePosts';
import { SORT_OPTIONS } from '../../utils/constants';
import SortBar from './SortBar';
import PostCard from './PostCard';
import InfiniteScroll from '../common/InfiniteScroll';
import Spinner from '../common/Spinner';
import EmptyState from '../common/EmptyState';
import '../../styles/feed.css';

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
          <PostCard key={post._id} post={post} />
        ))}
      </InfiniteScroll>

      {isFetchingNextPage && <Spinner />}

      {!hasNextPage && posts.length > 0 && (
        <p className="feed-status">You have reached the end </p>
      )}
    </section>
  );
}