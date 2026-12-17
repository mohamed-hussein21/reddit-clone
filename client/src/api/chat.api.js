import api from './axios';
import { handleApiError } from './auth.api';

// My conversations (each with the other user and the last message)
export async function getConversations() {
  const response = await api.get('/chat/conversations').catch(handleApiError);
  return response.data;
}

// Open the conversation with a user (the server creates it the first time)
export async function startConversation(username) {
  const response = await api.post('/chat/conversations', { username }).catch(handleApiError);
  return response.data;
}

// One page of messages; pass the oldest message id as `before` to load older ones
export async function getMessages(conversationId, before) {
  const response = await api
    .get(`/chat/conversations/${conversationId}/messages`, { params: before ? { before } : {} })
    .catch(handleApiError);
  return response.data;
}

export async function sendMessage(conversationId, text) {
  const response = await api
    .post(`/chat/conversations/${conversationId}/messages`, { text })
    .catch(handleApiError);
  return response.data;
}

// Total unread messages (the badge next to "Chat")
export async function getUnreadCount() {
  const response = await api.get('/chat/unread-count').catch(handleApiError);
  return response.data.count;
}

// I opened the conversation: mark the other user's messages as read
export async function markAsRead(conversationId) {
  const response = await api
    .post(`/chat/conversations/${conversationId}/read`)
    .catch(handleApiError);
  return response.data;
}
