// services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// API functions
export const login = async (credentials) => {
  const response = await api.post('/login', credentials);
  return response.data;
};

export const signup = async (userData) => {
  const response = await api.post('/signup', userData);
  return response.data;
};


export const getRooms = async () => {
  const response = await api.get('/rooms');
  return response.data;
};

export const createReservation = async (reservationData) => {
  const response = await api.post('/reservations', reservationData);
  return response.data;
};
export const getAdminSummary = async () => {
  const response = await api.get('/admin/summary');
  return response.data;
};
export const getAllReservations = async () => {
  const response = await api.get('/admin/reservations');
  return response.data;
};
export const updateReservationStatus = async (id, newStatus) => {
  const response = await api.patch(`/admin/reservations/${id}/status`, {
    status: newStatus,
  });
  return response.data;
};

export default api;