import api from './axios';
import { handleApiError } from './auth.api';

export async function search(query) {
  const response = await api
    .get('/search', {
      params: {
        q: query,
      },
    })
    .catch(handleApiError);

  return response.data;
}