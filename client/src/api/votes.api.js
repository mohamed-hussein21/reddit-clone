import api from './axios.js';
import { handleApiError } from './auth.api.js';

export async function sendVote(targetId, targetType, value) {
    const path = targetType === 'Post' ? 'posts' : 'comments';

    try {
        const res = await api.post(`/${path}/${targetId}/vote`, { value });
        return res.data;
    } catch (error) {
        handleApiError(error);
    }
}

export async function getVote(targetId, targetType) {
    const path = targetType === 'Post' ? 'posts' : 'comments';

    try {
        const res = await api.get(`/${path}/${targetId}/vote`);
        return res.data;
    } catch (error) {
        handleApiError(error);
    }
}