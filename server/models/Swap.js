const mongoose = require('mongoose');

const swapSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    offeredItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    requestedItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    offeredValue: {
      type: Number,
      default: 0,
    },
    requestedValue: {
      type: Number,
      default: 0,
    },
    message: {
      type: String,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['PENDING', 'NEGOTIATING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED'],
      default: 'PENDING',
    },
    exchangeMethod: {
      type: String,
      enum: ['LOCAL_EXCHANGE', 'SHIPPING', ''],
      default: '',
    },
    exchangeLocation: {
      type: String,
      default: '',
    },
    shippingDetails: {
      type: String,
      default: '',
    },
    negotiationStartedAt: Date,
    acceptedAt: Date,
    completedAt: Date,
    cancelledAt: Date,
  },
  {
    timestamps: true,
    // Optimistic locking to prevent race conditions
    optimisticConcurrency: true,
  }
);

// Indexes
swapSchema.index({ requester: 1, status: 1 });
swapSchema.index({ receiver: 1, status: 1 });
swapSchema.index({ offeredItem: 1, status: 1 });
swapSchema.index({ requestedItem: 1, status: 1 });

module.exports = mongoose.model('Swap', swapSchema);
