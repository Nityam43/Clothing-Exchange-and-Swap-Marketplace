const Listing = require('../models/Listing');
const cloudinary = require('../config/cloudinary');
const { calculateValue } = require('../services/valueCalculator');
const { findMatches } = require('../services/swapMatchingService');
const { AppError } = require('../middleware/errorMiddleware');
const { normalizeSubcontinentCountry } = require('../config/subcontinentConfig');
const fs = require('fs');
const path = require('path');

// Local upload storage directory
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const saveLocalFile = (file) => {
  const ext = path.extname(file.originalname) || '.jpg';
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  const filepath = path.join(uploadsDir, filename);
  fs.writeFileSync(filepath, file.buffer);
  const baseUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
  return {
    url: `${baseUrl}/uploads/${filename}`,
    publicId: filename
  };
};

// Helper to upload buffer to Cloudinary
const uploadToCloudinary = (buffer, folder = 'clothing-swap') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', transformation: [{ width: 800, height: 800, crop: 'limit', quality: 'auto' }] },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
};

// @desc    Get all listings (with search, filter, sort, pagination)
// @route   GET /api/listings
exports.getListings = async (req, res, next) => {
  try {
    const { search, category, size, brand, condition, city, state, country, owner, minValue, maxValue, sort, page = 1, limit = 100, status } = req.query;
    const filter = {};

    // Only show available listings by default (unless admin or owner filtering)
    if (status) {
      filter.status = status;
    } else {
      filter.status = 'AVAILABLE';
    }

    if (owner) filter.owner = owner;
    if (category) filter.category = category;
    if (size) filter.size = size;
    if (condition) filter.condition = condition;
    if (city) filter.city = { $regex: city, $options: 'i' };
    if (state) filter.state = { $regex: state, $options: 'i' };
    if (country) filter.country = country;
    if (brand) filter.brand = { $regex: brand, $options: 'i' };

    if (minValue || maxValue) {
      filter.estimatedValue = {};
      if (minValue) filter.estimatedValue.$gte = Number(minValue);
      if (maxValue) filter.estimatedValue.$lte = Number(maxValue);
    }

    // Text search
    if (search) {
      filter.$text = { $search: search };
    }

    // Sorting
    let sortOption = { createdAt: -1 }; // Default: newest
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    else if (sort === 'price_low') sortOption = { estimatedValue: 1 };
    else if (sort === 'price_high') sortOption = { estimatedValue: -1 };

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [listings, total] = await Promise.all([
      Listing.find(filter)
        .populate('owner', 'name city state country profileImage')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Listing.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        listings,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single listing
// @route   GET /api/listings/:id
exports.getListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('owner', 'name email city state profileImage bio successfulSwaps createdAt');

    if (!listing) {
      throw new AppError('Listing not found', 404);
    }

    res.json({ success: true, data: { listing } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create listing
// @route   POST /api/listings
exports.createListing = async (req, res, next) => {
  try {
    const { title, description, category, brand, size, condition, city, state, country, estimatedValue: customEstimatedValue } = req.body;

    if (!title || !description || !category || !size || !condition) {
      throw new AppError('Title, description, category, size, and condition are required', 422);
    }

    const normalizedCountry = country
      ? normalizeSubcontinentCountry(country)
      : (req.user.country || 'India');
    if (!normalizedCountry) {
      throw new AppError(
        'Listings can only be created within the Indian Subcontinent (India, Nepal, Bangladesh, Sri Lanka, Bhutan, Pakistan, Maldives)',
        422
      );
    }

    // Upload images to Cloudinary with local storage fallback
    let images = [];
    const cloudinaryConfigured = process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_CLOUD_NAME !== 'demo' &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_KEY !== 'demo';

    if (req.files && req.files.length > 0) {
      if (req.files.length > 5) {
        throw new AppError('Maximum 5 images allowed', 422);
      }
      if (cloudinaryConfigured) {
        try {
          const uploadPromises = req.files.map((file) => uploadToCloudinary(file.buffer));
          const results = await Promise.all(uploadPromises);
          images = results.map((r) => ({ url: r.secure_url, publicId: r.public_id }));
        } catch (uploadErr) {
          console.warn('[WARN] Cloudinary upload failed, falling back to local file storage:', uploadErr.message);
          images = req.files.map(saveLocalFile);
        }
      } else {
        images = req.files.map(saveLocalFile);
      }
    }

    // If no images uploaded or upload failed, use a placeholder
    if (images.length === 0) {
      images = [{ url: `https://placehold.co/600x600/1a1a2e/16db65?text=${encodeURIComponent(category)}`, publicId: '' }];
    }

    // Calculate estimated value, allowing user to set their own estimated swap value
    const autoCalculatedValue = calculateValue(category, brand, condition);
    const parsedCustom = Number(customEstimatedValue);
    const estimatedValue = (!isNaN(parsedCustom) && parsedCustom > 0) ? parsedCustom : autoCalculatedValue;

    const listing = await Listing.create({
      owner: req.user._id,
      title,
      description,
      category,
      brand: brand || 'Generic',
      size,
      condition,
      images,
      estimatedValue,
      city: city || req.user.city,
      state: state || req.user.state,
      country: normalizedCountry,
    });

    const populated = await listing.populate('owner', 'name city state profileImage');

    res.status(201).json({
      success: true,
      message: 'Listing created successfully',
      data: { listing: populated },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update listing
// @route   PUT /api/listings/:id
exports.updateListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      throw new AppError('Listing not found', 404);
    }

    // Check ownership (IDOR prevention)
    if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
      throw new AppError('Not authorized to edit this listing', 403);
    }

    // Cannot edit swapped items
    if (listing.status === 'SWAPPED') {
      throw new AppError('Cannot edit a swapped listing', 409);
    }

    const { title, description, category, brand, size, condition, city, state, country, estimatedValue: customEstimatedValue } = req.body;

    if (country !== undefined) {
      const normalizedCountry = normalizeSubcontinentCountry(country);
      if (!normalizedCountry) {
        throw new AppError(
          'Listings are restricted to the Indian Subcontinent (India, Nepal, Bangladesh, Sri Lanka, Bhutan, Pakistan, Maldives)',
          422
        );
      }
      listing.country = normalizedCountry;
    }

    if (title) listing.title = title;
    if (description) listing.description = description;
    if (category) listing.category = category;
    if (brand) listing.brand = brand;
    if (size) listing.size = size;
    if (condition) listing.condition = condition;
    if (city) listing.city = city;
    if (state) listing.state = state;

    // Set custom estimated value or recalculate value if category/brand/condition changed
    const parsedCustom = Number(customEstimatedValue);
    if (!isNaN(parsedCustom) && parsedCustom > 0) {
      listing.estimatedValue = parsedCustom;
    } else if (category || brand || condition) {
      listing.estimatedValue = calculateValue(
        listing.category,
        listing.brand,
        listing.condition
      );
    }

    // Handle new images with local storage fallback
    if (req.files && req.files.length > 0) {
      const cloudinaryConfigured = process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_CLOUD_NAME !== 'demo' &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_KEY !== 'demo';

      if (cloudinaryConfigured) {
        try {
          const uploadPromises = req.files.map((file) => uploadToCloudinary(file.buffer));
          const results = await Promise.all(uploadPromises);
          const newImages = results.map((r) => ({ url: r.secure_url, publicId: r.public_id }));
          listing.images = [...listing.images, ...newImages].slice(0, 5); // Max 5 images
        } catch (uploadErr) {
          console.warn('[WARN] Cloudinary upload failed during update, saving locally:', uploadErr.message);
          const newImages = req.files.map(saveLocalFile);
          listing.images = [...listing.images, ...newImages].slice(0, 5);
        }
      } else {
        const newImages = req.files.map(saveLocalFile);
        listing.images = [...listing.images, ...newImages].slice(0, 5);
      }
    }

    await listing.save();
    await listing.populate('owner', 'name city state profileImage');

    res.json({
      success: true,
      message: 'Listing updated successfully',
      data: { listing },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete listing
// @route   DELETE /api/listings/:id
exports.deleteListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      throw new AppError('Listing not found', 404);
    }

    if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
      throw new AppError('Not authorized to delete this listing', 403);
    }

    // Soft delete
    listing.status = 'REMOVED';
    await listing.save();

    res.json({ success: true, message: 'Listing removed successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's own listings
// @route   GET /api/listings/my
exports.getMyListings = async (req, res, next) => {
  try {
    const listings = await Listing.find({ owner: req.user._id, status: { $ne: 'REMOVED' } })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: { listings } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get location-based + value-matched swap suggestions for a listing
// @route   GET /api/listings/:id/suggestions
exports.getSuggestedMatches = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).lean();
    if (!listing) throw new AppError('Listing not found', 404);
    if (listing.status !== 'AVAILABLE') throw new AppError('Listing is not available for swap', 409);

    const matches = await findMatches(listing, 10);

    res.json({
      success: true,
      data: {
        listing: { _id: listing._id, title: listing.title, city: listing.city, state: listing.state },
        matches,
      },
    });
  } catch (error) {
    next(error);
  }
};
