import axios from 'axios';

// Dev: '/api' (proxied by Vite). Production: VITE_API_URL, e.g. https://findit-api.onrender.com/api
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000, // Render free tier can take a while to wake up
});

/** Turns any Axios failure into { message, fieldErrors } the UI can show. */
export const parseError = (err) => {
  if (err.response) {
    const { message, errors } = err.response.data || {};
    const fieldErrors = {};
    (errors || []).forEach((e) => { fieldErrors[e.field] = e.message; });
    return { message: message || 'Something went wrong. Please try again.', fieldErrors };
  }
  if (err.code === 'ECONNABORTED') return { message: 'The server took too long to respond. Please try again.', fieldErrors: {} };
  return { message: 'Cannot reach the server. Check your connection and that the API is running.', fieldErrors: {} };
};

export const getItems = (params = {}) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));
  return api.get('/items', { params: clean }).then((r) => r.data.data);
};
export const getItem = (id) => api.get(`/items/${id}`).then((r) => r.data.data);
export const getStats = () => api.get('/items/stats').then((r) => r.data.data);
export const createItem = (payload) => api.post('/items', payload).then((r) => r.data.data);
export const updateItem = (id, payload) => api.put(`/items/${id}`, payload).then((r) => r.data.data);
export const deleteItem = (id) => api.delete(`/items/${id}`).then((r) => r.data);
