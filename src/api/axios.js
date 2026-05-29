import axios from 'axios';

const api = axios.create({
  baseURL: 'https://kiddies-annex-api.onrender.com',
});

// Attach token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ka_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — token expired or invalid
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ka_admin');
      localStorage.removeItem('ka_admin_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
