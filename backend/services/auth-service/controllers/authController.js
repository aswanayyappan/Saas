const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiResponse = require('../../../shared/apiResponse');
const { asyncHandler, AppError } = require('../../../shared/errorHandler');

// Generate JWT Token
const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, email: user.email, role: user.role, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
};

// Set token in both response body AND httpOnly cookie
const sendTokenResponse = (res, user, statusCode = 200, message = 'Success') => {
    const token = generateToken(user);

    // Cookie options
    const cookieOptions = {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/'
    };

    res.cookie('token', token, cookieOptions);

    return res.status(statusCode).json({
        success: true,
        message,
        data: {
            user: user.toJSON ? user.toJSON() : user,
            token
        },
        meta: null,
        errors: null
    });
};

// @desc    Register new user
// @route   POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
    const { name, email, password, role, phone, storeName, storeDescription } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
        return ApiResponse.badRequest(res, 'Name, email, and password are required', [
            ...(!name ? [{ field: 'name', message: 'Name is required' }] : []),
            ...(!email ? [{ field: 'email', message: 'Email is required' }] : []),
            ...(!password ? [{ field: 'password', message: 'Password is required' }] : [])
        ]);
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return ApiResponse.error(res, {
            message: 'User with this email already exists',
            statusCode: 409,
            errors: [{ field: 'email', message: 'Email already registered' }]
        });
    }

    // Prevent self-registration as admin
    const userRole = role === 'admin' ? 'customer' : (role || 'customer');

    // Validate seller fields
    if (userRole === 'seller' && !storeName) {
        return ApiResponse.badRequest(res, 'Store name is required for seller registration', [
            { field: 'storeName', message: 'Store name is required when registering as seller' }
        ]);
    }

    const user = await User.create({
        name,
        email,
        password,
        role: userRole,
        phone,
        storeName: userRole === 'seller' ? storeName : undefined,
        storeDescription: userRole === 'seller' ? storeDescription : undefined
    });

    sendTokenResponse(res, user, 201, 'Registration successful');
});

// @desc    Login user
// @route   POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return ApiResponse.badRequest(res, 'Please provide email and password', [
            ...(!email ? [{ field: 'email', message: 'Email is required' }] : []),
            ...(!password ? [{ field: 'password', message: 'Password is required' }] : [])
        ]);
    }

    const user = await User.findOne({ email, isActive: true }).select('+password');
    if (!user) {
        return ApiResponse.unauthorized(res, 'Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        return ApiResponse.unauthorized(res, 'Invalid email or password');
    }

    sendTokenResponse(res, user, 200, 'Login successful');
});

// @desc    Logout — clear cookie
// @route   POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
    res.cookie('token', 'none', {
        expires: new Date(Date.now() + 5 * 1000), // 5 seconds
        httpOnly: true,
        sameSite: 'lax',
        path: '/'
    });

    return ApiResponse.success(res, { message: 'Logged out successfully' });
});

// @desc    Refresh token (extends session)
// @route   POST /api/auth/refresh-token
exports.refreshToken = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user || !user.isActive) {
        return ApiResponse.unauthorized(res, 'User not found or inactive');
    }

    sendTokenResponse(res, user, 200, 'Token refreshed');
});

// @desc    Get current user profile
// @route   GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).lean();
    if (!user) {
        return ApiResponse.notFound(res, 'User not found');
    }

    return ApiResponse.success(res, { data: user });
});

// @desc    Update password
// @route   PUT /api/auth/update-password
exports.updatePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return ApiResponse.badRequest(res, 'Please provide current and new password', [
            ...(!currentPassword ? [{ field: 'currentPassword', message: 'Current password is required' }] : []),
            ...(!newPassword ? [{ field: 'newPassword', message: 'New password is required' }] : [])
        ]);
    }

    if (newPassword.length < 6) {
        return ApiResponse.validationError(res, [
            { field: 'newPassword', message: 'New password must be at least 6 characters' }
        ]);
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
        return ApiResponse.notFound(res, 'User not found');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
        return ApiResponse.unauthorized(res, 'Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    sendTokenResponse(res, user, 200, 'Password updated successfully');
});

// @desc    Update user profile
// @route   PUT /api/auth/update-profile
exports.updateProfile = asyncHandler(async (req, res) => {
    const allowedFields = ['name', 'phone', 'avatar', 'storeName', 'storeDescription'];
    const updates = {};
    allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    });

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
        new: true,
        runValidators: true
    }).lean();

    return ApiResponse.success(res, { data: user, message: 'Profile updated successfully' });
});

// @desc    Add address
// @route   POST /api/auth/address
exports.addAddress = asyncHandler(async (req, res) => {
    const { street, city, state, zip, country, isDefault } = req.body;

    if (!street || !city || !state || !zip) {
        return ApiResponse.badRequest(res, 'Street, city, state, and zip are required', [
            ...(!street ? [{ field: 'street', message: 'Street is required' }] : []),
            ...(!city ? [{ field: 'city', message: 'City is required' }] : []),
            ...(!state ? [{ field: 'state', message: 'State is required' }] : []),
            ...(!zip ? [{ field: 'zip', message: 'Zip is required' }] : [])
        ]);
    }

    const user = await User.findById(req.user.id);
    if (!user) {
        return ApiResponse.notFound(res, 'User not found');
    }

    if (isDefault) {
        user.addresses.forEach(addr => { addr.isDefault = false; });
    }

    user.addresses.push({ street, city, state, zip, country, isDefault });
    await user.save();

    return ApiResponse.created(res, { data: user.addresses, message: 'Address added successfully' });
});

// @desc    Delete address
// @route   DELETE /api/auth/address/:addressId
exports.deleteAddress = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) {
        return ApiResponse.notFound(res, 'User not found');
    }

    user.addresses = user.addresses.filter(
        addr => addr._id.toString() !== req.params.addressId
    );
    await user.save();

    return ApiResponse.success(res, { data: user.addresses, message: 'Address removed' });
});
