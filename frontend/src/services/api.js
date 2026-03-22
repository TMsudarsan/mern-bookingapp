import axios from 'axios';
import { useAuth } from '@clerk/clerk-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Helper: create an axios instance with auth token injected
export const createAuthApi = (token) => {
  const instance = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return instance;
};

// Room APIs
export const roomAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getByType: (type, params) => api.get(`/rooms/${type}`, { params }),
};

// Booking APIs
export const bookingAPI = {
  checkAvailability: (params) => api.get('/bookings/availability', { params }),
  create: (token, data) => createAuthApi(token).post('/bookings', data),
  getUserBookings: (token) => createAuthApi(token).get('/bookings/user'),
  getAllBookings: (token, params) => createAuthApi(token).get('/bookings/admin', { params }),
  updateStatus: (token, id, data) => createAuthApi(token).put(`/bookings/${id}/status`, data),
};

// Review APIs
export const reviewAPI = {
  getByRoomType: (roomType) => api.get(`/reviews/${roomType}`),
  create: (token, data) => createAuthApi(token).post('/reviews', data),
};

// Admin APIs
export const adminAPI = {
  getAnalytics: (token) => createAuthApi(token).get('/admin/analytics'),
  updateRoomPrice: (token, type, data) => createAuthApi(token).put(`/rooms/${type}/price`, data),
};

// User APIs
export const userAPI = {
  getMe: (token) => createAuthApi(token).get('/users/me'),
  updateMe: (token, data) => createAuthApi(token).put('/users/me', data),
};
