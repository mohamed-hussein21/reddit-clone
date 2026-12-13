import api from './axios';
import { handleApiError } from './auth.api';

export async function createCommunity(data) {
  const response = await api
    .post('/communities', data)
    .catch(handleApiError);

  return response.data;
}

export async function getCommunityByName(name) {
  const response = await api
    .get(`/communities/${name}`)
    .catch(handleApiError);

  return response.data;
}

export async function joinCommunity(name) {
  const response = await api
    .post(`/communities/${name}/join`)
    .catch(handleApiError);

  return response.data;
}

export async function leaveCommunity(name) {
  const response = await api
    .post(`/communities/${name}/leave`)
    .catch(handleApiError);

  return response.data;
}

export async function getPendingJoinRequests(communityId) {
  const response = await api
    .get(`/communities/${communityId}/requests`)
    .catch(handleApiError);

  return response.data;
}

export async function reviewJoinRequest(communityId, requestId, status) {
  const response = await api
    .patch(`/communities/${communityId}/requests/${requestId}`, {
      status,
    })
    .catch(handleApiError);

  return response.data;
}