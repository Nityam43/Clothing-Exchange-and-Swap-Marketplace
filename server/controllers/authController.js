const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Listing = require('../models/Listing');
const { AppError } = require('../middleware/errorMiddleware');
const { normalizeSubcontinentCountry } = require('../config/subcontinentConfig');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
};

// Compute total active wardrobe swap value (in INR) for a user
const computeWardrobeValue = async (userId) => {
  const result = await Listing.aggregate([
    { $match: { owner: userId, status: { $ne: 'REMOVED' } } },
    { $group: { _id: null, total: { $sum: '$estimatedValue' } } },
  ]);
  return result[0]?.total || 0;
};

// Set cookie options
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, city, state, country } = req.body;

    if (!name || !email || !password) {
      throw new AppError('Name, email, and password are required', 422);
    }

    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters', 422);
    }

    const normalizedCountry = normalizeSubcontinentCountry(country);
    if (!normalizedCountry) {
      throw new AppError(
        'AETHER//SWAP operates exclusively in the Indian Subcontinent (India, Nepal, Bangladesh, Sri Lanka, Bhutan, Pakistan, Maldives)',
        422
      );
    }

    // Check for existing user
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new AppError('Email already registered', 409);
    }

    const user = await User.create({
      name,
      email,
      password,
      city,
      state,
      country: normalizedCountry,
    });
    const token = generateToken(user._id);

    const userData = user.toJSON();
    userData.wardrobeValue = 0;

    res.cookie('token', token, cookieOptions);
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user: userData, token },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required', 422);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account has been suspended', 403);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('Invalid credentials', 401);
    }

    // Update location telemetry if detected location inside Indian Subcontinent is provided
    const { city, state, country } = req.body;
    const detectedCountry = country ? normalizeSubcontinentCountry(country) : null;
    if (city && city.trim() && city !== 'Location not set' && (!country || detectedCountry)) {
      user.city = city.trim();
      if (state && state.trim()) {
        user.state = state.trim();
      }
      if (detectedCountry) {
        user.country = detectedCountry;
      }
      await user.save();
    }

    const token = generateToken(user._id);
    res.cookie('token', token, cookieOptions);

    // Don't send password
    user.password = undefined;
    const wardrobeValue = await computeWardrobeValue(user._id);
    const userData = user.toJSON();
    userData.wardrobeValue = wardrobeValue;

    res.json({
      success: true,
      message: 'Login successful',
      data: { user: userData, token },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
exports.logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });
  res.json({ success: true, message: 'Logged out successfully' });
};

// @desc    Get current user
// @route   GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const wardrobeValue = await computeWardrobeValue(user._id);
    const userData = user.toJSON();
    userData.wardrobeValue = wardrobeValue;
    res.json({ success: true, data: { user: userData } });
  } catch (error) {
    next(error);
  }
};
