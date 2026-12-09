const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Listing = require('../models/Listing');
const { AppError } = require('../middleware/errorMiddleware');
const { normalizeSubcontinentCountry } = require('../config/subcontinentConfig');

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const saveLocalProfileImage = (file) => {
  const ext = path.extname(file.originalname) || '.jpg';
  const filename = `avatar-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  const filepath = path.join(uploadsDir, filename);
  fs.writeFileSync(filepath, file.buffer);
  const baseUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
  return `${baseUrl}/uploads/${filename}`;
};

// @desc    Get user profile
// @route   GET /api/users/:id
exports.getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) throw new AppError('User not found', 404);

    const [listingCount, valueAgg] = await Promise.all([
      Listing.countDocuments({ owner: user._id, status: { $ne: 'REMOVED' } }),
      Listing.aggregate([
        { $match: { owner: user._id, status: { $ne: 'REMOVED' } } },
        { $group: { _id: null, total: { $sum: '$estimatedValue' } } },
      ]),
    ]);
    const wardrobeValue = valueAgg[0]?.total || 0;

    res.json({
      success: true,
      data: {
        user,
        stats: { listings: listingCount, swaps: user.successfulSwaps, wardrobeValue },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile
// @route   PUT /api/users/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, bio, city, state, country } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (city !== undefined) user.city = city;
    if (state !== undefined) user.state = state;
    if (country !== undefined) {
      const normalizedCountry = normalizeSubcontinentCountry(country);
      if (!normalizedCountry) {
        throw new AppError(
          'Profile location must be within the Indian Subcontinent (India, Nepal, Bangladesh, Sri Lanka, Bhutan, Pakistan, Maldives)',
          422
        );
      }
      user.country = normalizedCountry;
    }

    // Handle profile image upload with local fallback
    if (req.file) {
      const cloudinaryConfigured = process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_CLOUD_NAME !== 'demo' &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_KEY !== 'demo';

      if (cloudinaryConfigured) {
        try {
          const cloudinary = require('../config/cloudinary');
          const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              { folder: 'clothing-swap/profiles', transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }] },
              (error, result) => { if (error) reject(error); else resolve(result); }
            );
            stream.end(req.file.buffer);
          });
          user.profileImage = result.secure_url;
        } catch (uploadErr) {
          console.warn('[WARN] Cloudinary profile upload failed, saving locally:', uploadErr.message);
          user.profileImage = saveLocalProfileImage(req.file);
        }
      } else {
        user.profileImage = saveLocalProfileImage(req.file);
      }
    }

    await user.save();

    res.json({ success: true, message: 'Profile updated', data: { user } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's listings
// @route   GET /api/users/me/listings
exports.getMyListings = async (req, res, next) => {
  try {
    const listings = await Listing.find({ owner: req.user._id, status: { $ne: 'REMOVED' } }).sort({ createdAt: -1 });
    res.json({ success: true, data: { listings } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's swaps
// @route   GET /api/users/me/swaps
exports.getMySwaps = async (req, res, next) => {
  try {
    const Swap = require('../models/Swap');
    const swaps = await Swap.find({
      $or: [{ requester: req.user._id }, { receiver: req.user._id }],
    })
      .populate('requester', 'name profileImage city')
      .populate('receiver', 'name profileImage city')
      .populate('offeredItem', 'title images estimatedValue category condition status')
      .populate('requestedItem', 'title images estimatedValue category condition status')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: { swaps } });
  } catch (error) {
    next(error);
  }
};
