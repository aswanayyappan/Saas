import api from './api';

export const createCheckoutSession = (data) =>
    api.post('/api/payments/create-checkout-session', data);

export const getPaymentStatus = (orderId) =>
    api.get(`/api/payments/status/${orderId}`);
