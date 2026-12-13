import api from './axios';
import { handleApiError } from './auth.api';

// Returns the post object from GET /api/posts/:id ({ post })
export async function getPostById(postId) {
  const response = await api.get(`/posts/${postId}`).catch(handleApiError);
  return response.data.post;
}