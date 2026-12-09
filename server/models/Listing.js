const mongoose = require('mongoose');
const { SUPPORTED_COUNTRIES } = require('../config/subcontinentConfig');

const listingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'T-Shirt', 'Shirt', 'Jeans', 'Trousers', 'Jacket',
        'Hoodie', 'Dress', 'Skirt', 'Shorts', 'Sweater',
        'Shoes', 'Accessories', 'Other',
      ],
    },
    brand: {
      type: String,
      trim: true,
      default: 'Generic',
    },
    size: {
      type: String,
      required: [true, 'Size is required'],
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'],
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      enum: ['New', 'Like New', 'Good', 'Fair'],
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String },
      },
    ],
    estimatedValue: {
      type: Number,
      required: true,
      min: [0, 'Value cannot be negative'],
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    country: {
      type: String,
      enum: SUPPORTED_COUNTRIES,
      default: 'India',
      trim: true,
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'PENDING_SWAP', 'SWAPPED', 'REMOVED'],
      default: 'AVAILABLE',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient querying
listingSchema.index({ status: 1, city: 1, category: 1 });
listingSchema.index({ title: 'text', brand: 'text', description: 'text' });
listingSchema.index({ owner: 1 });
listingSchema.index({ estimatedValue: 1 });

module.exports = mongoose.model('Listing', listingSchema);
