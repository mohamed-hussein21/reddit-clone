import api from './axios';
import { handleApiError } from './auth.api';

// type: 'home' | 'popular' | 'community'
const feedUrl = (type, communityName) => {
  if (type === 'home') return '/posts/feed';
  if (type === 'community') return `/communities/${communityName}/posts`;
  return '/posts/popular';
};

// Returns { posts, page, limit, total, totalPages, hasMore }
export async function getFeed({ type, communityName, sort = 'new', page = 1, limit = 10 }) {
  const response = await api
    .get(feedUrl(type, communityName), { params: { sort, page, limit } })
    .catch(handleApiError);

  // If VITE_API_URL is missing, the request goes to the React dev server,
  // which answers with an HTML page instead of JSON. Fail with a clear message.
  if (!Array.isArray(response.data?.posts)) {
    throw new Error('Could not load posts. Check VITE_API_URL in client/.env');
  }

  return response.data;
}