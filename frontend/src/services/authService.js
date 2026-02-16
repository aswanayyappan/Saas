import api from './api';

export const login = (credentials) => api.post('/api/auth/login', credentials);

export const register = (data) => api.post('/api/auth/register', data);

export const logout = () => api.post('/api/auth/logout');

export const getMe = () => api.get('/api/auth/me');

export const updateProfile = (data) => api.put('/api/auth/update-profile', data);

export const updatePassword = (data) => api.put('/api/auth/update-password', data);

export const addAddress = (address) => api.post('/api/auth/address', address);

export const deleteAddress = (addressId) => api.delete(`/api/auth/address/${addressId}`);
