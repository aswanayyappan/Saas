import api from './api';

export const getProductReviews = (productId) =>
    api.get(`/api/reviews/${productId}`);

export const addReview = (productId, data) =>
    api.post(`/api/reviews/${productId}`, data);

export const deleteReview = (id) => api.delete(`/api/reviews/${id}`);
