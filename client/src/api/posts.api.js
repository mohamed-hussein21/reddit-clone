import api from './axios';
import { handleApiError } from './auth.api';

function buildPostFormData({ title, body, type, url, community, imageFile, removeImage }) {
  const formData = new FormData();

  if (title !== undefined) formData.append('title', title);
  if (body !== undefined) formData.append('body', body);
  if (type !== undefined) formData.append('type', type);
  if (url !== undefined) formData.append('url', url);
  if (community !== undefined) formData.append('community', community);
  if (removeImage) formData.append('removeImage', 'true');
  if (imageFile) formData.append('image', imageFile);

  return formData;
}

// Returns the post object from GET /api/posts/:id ({ post })
export async function getPostById(postId) {
  const response = await api.get(`/posts/${postId}`).catch(handleApiError);
  return response.data.post;
}

// Creates a post (supports text, link, image, and image_link) -> returns post
export async function createPost(data) {
  const formData = buildPostFormData(data);
  const response = await api.post('/posts', formData).catch(handleApiError);
  return response.data.post;
}

// Updates a post (author only) -> returns updated post
export async function updatePost(postId, data) {
  const formData = buildPostFormData(data);
  const response = await api.patch(`/posts/${postId}`, formData).catch(handleApiError);
  return response.data.post;
}

// Soft-deletes a post (author only)
export async function deletePost(postId) {
  const response = await api.delete(`/posts/${postId}`).catch(handleApiError);
  return response.data;
}