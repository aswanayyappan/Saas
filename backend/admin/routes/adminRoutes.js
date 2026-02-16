const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../shared/auth');
const {
    getAllUsers,
    changeUserRole,
    deleteUser,
    getDashboard
} = require('../controllers/adminController');

// All admin routes require admin role
router.use(authenticate);
router.use(authorize('admin'));

router.get('/users', getAllUsers);
router.put('/users/:id/role', changeUserRole);
router.delete('/users/:id', deleteUser);
router.get('/dashboard', getDashboard);

module.exports = router;
