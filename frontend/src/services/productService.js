import api from './api';

export const getProducts = (params) => api.get('/api/products', { params });

export const getProduct = (id) => api.get(`/api/products/${id}`);

export const createProduct = (data) => api.post('/api/products', data);

export const updateProduct = (id, data) => api.put(`/api/products/${id}`, data);

export const deleteProduct = (id) => api.delete(`/api/products/${id}`);

export const getMyProducts = () => api.get('/api/products/seller/my-products');

export const getAllProductsAdmin = () => api.get('/api/products/admin/all-products');
