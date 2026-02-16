const express = require('express');
const router = express.Router();
const { authenticate } = require('../../../shared/auth');
const {
    register,
    login,
    logout,
    refreshToken,
    getMe,
    updatePassword,
    updateProfile,
    addAddress,
    deleteAddress
} = require('../controllers/authController');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.post('/logout', authenticate, logout);
router.post('/refresh-token', authenticate, refreshToken);
router.get('/me', authenticate, getMe);
router.put('/update-password', authenticate, updatePassword);
router.put('/update-profile', authenticate, updateProfile);
router.post('/address', authenticate, addAddress);
router.delete('/address/:addressId', authenticate, deleteAddress);

module.exports = router;
