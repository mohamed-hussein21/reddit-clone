import api from './axios';
import { handleApiError } from './auth.api';

// Public list of moderators (users) of a community
export async function getModerators(communityId) {
  const response = await api.get(`/communities/${communityId}/moderators`).catch(handleApiError);
  return response.data;
}

export async function removePost(communityId, postId) {
  const response = await api
    .delete(`/communities/${communityId}/mod/posts/${postId}`)
    .catch(handleApiError);
  return response.data;
}

export async function removeComment(communityId, commentId) {
  const response = await api
    .delete(`/communities/${communityId}/mod/comments/${commentId}`)
    .catch(handleApiError);
  return response.data;
}

// Add a member as moderator (any moderator can do this)
export async function addModerator(communityId, userId) {
  const response = await api
    .post(`/communities/${communityId}/moderators`, { userId })
    .catch(handleApiError);
  return response.data;
}

// Remove a moderator (owner only)
export async function removeModerator(communityId, userId) {
  const response = await api
    .delete(`/communities/${communityId}/moderators/${userId}`)
    .catch(handleApiError);
  return response.data;
}

// Transfer community ownership to another member (owner only)
export async function transferOwnership(communityId, userId) {
  const response = await api
    .patch(`/communities/${communityId}/owner`, { userId })
    .catch(handleApiError);
  return response.data;
}

// Search community members (not moderators) by username, for the add-moderator suggestions
export async function searchMembers(communityId, query) {
  const response = await api
    .get(`/communities/${communityId}/members/search`, { params: { q: query } })
    .catch(handleApiError);
  return response.data;
}
