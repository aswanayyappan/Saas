import api from './api';

export const createOrder = (data) => api.post('/api/orders', data);

export const getMyOrders = () => api.get('/api/orders/my-orders');

export const getSellerOrders = () => api.get('/api/orders/seller-orders');

export const getOrder = (id) => api.get(`/api/orders/${id}`);

export const updateOrderStatus = (id, data) => api.put(`/api/orders/${id}/status`, data);
