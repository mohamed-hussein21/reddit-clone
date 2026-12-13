import api from './axios.js';

// Create a new community
export async function createCommunity(data) {
  const response = await api.post('/communities', data);
  return response.data;
}

// Get community by name
export async function getCommunityByName(name) {
  const response = await api.get(`/communities/${name}`);
  return response.data;
}

// Join a community or request to join a private community
export async function joinCommunity(name) {
  const response = await api.post(`/communities/${name}/join`);
  return response.data;
}

// Leave a community
export async function leaveCommunity(name) {
  const response = await api.post(`/communities/${name}/leave`);
  return response.data;
}

// Get pending join requests
export async function getPendingJoinRequests(communityId) {
  const response = await api.get(
    `/communities/${communityId}/requests`
  );
  return response.data;
}

// Approve or reject a join request
export async function reviewJoinRequest(communityId, requestId, status) {
  const response = await api.patch(
    `/communities/${communityId}/requests/${requestId}`,
    { status }
  );
  return response.data;
}