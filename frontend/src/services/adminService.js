import api from './api';

export const getAllUsers = () => api.get('/api/admin/users');

export const changeUserRole = (id, data) => api.put(`/api/admin/users/${id}/role`, data);

export const deleteUser = (id) => api.delete(`/api/admin/users/${id}`);

export const getDashboard = () => api.get('/api/admin/dashboard');
