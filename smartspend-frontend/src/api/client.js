import axios from 'axios';

// All requests go through this one axios instance.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
});

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is missing/expired the backend answers 401: log out and go to the login page.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

/** Turns any error into a readable message. */
export const errMsg = (e) => {
  const data = e.response?.data;
  if (data?.fieldErrors) return Object.values(data.fieldErrors).join('. ');
  return data?.message || (e.request && !e.response ? 'Cannot reach the server. Is the backend running?' : e.message) || 'Something went wrong';
};
