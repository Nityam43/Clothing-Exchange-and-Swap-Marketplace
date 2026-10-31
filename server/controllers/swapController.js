const mongoose = require('mongoose');
const Swap = require('../models/Swap');
const Listing = require('../models/Listing');
const User = require('../models/User');
const { AppError } = require('../middleware/errorMiddleware');
const { calculateFairness } = require('../services/valueCalculator');
const { notifySwapRequest, notifySwapAccepted, notifySwapRejected, notifySwapCompleted, notifySwapCancelled } = require('../services/notificationService');

// Valid state transitions (FSM)
const VALID_TRANSITIONS = {
  PENDING: ['NEGOTIATING', 'ACCEPTED', 'REJECTED', 'CANCELLED'],
  NEGOTIATING: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
  ACCEPTED: ['COMPLETED', 'CANCELLED'],
  REJECTED: [],
  CANCELLED: [],
  COMPLETED: [],
};

// @desc    Create swap request
// @route   POST /api/swaps
exports.createSwap = async (req, res, next) => {
  try {
    const { offeredItemId, requestedItemId, message } = req.body;

    if (!offeredItemId || !requestedItemId) {
      throw new AppError('Both offered and requested items are required', 422);
    }

    const [offeredItem, requestedItem] = await Promise.all([
      Listing.findById(offeredItemId),
      Listing.findById(requestedItemId).populate('owner', 'name'),
    ]);

    if (!offeredItem || !requestedItem) {
      throw new AppError('One or both listings not found', 404);
    }

    // Rule: Cannot swap with yourself
    if (offeredItem.owner.toString() === requestedItem.owner._id.toString()) {
      throw new AppError('Cannot swap with yourself', 400);
    }

    // Rule: Only owner can offer their item
    if (offeredItem.owner.toString() !== req.user._id.toString()) {
      throw new AppError('You can only offer your own items', 403);
    }

    // Rule: Both items must be available
    if (offeredItem.status !== 'AVAILABLE') {
      throw new AppError('Your offered item is not available for swap', 409);
    }
    if (requestedItem.status !== 'AVAILABLE') {
      throw new AppError('The requested item is not available for swap', 409);
    }

    // Rule: No duplicate active requests for same item pair
    const existingSwap = await Swap.findOne({
      offeredItem: offeredItemId,
      requestedItem: requestedItemId,
      status: { $in: ['PENDING', 'NEGOTIATING', 'ACCEPTED'] },
    });

    if (existingSwap) {
      throw new AppError('An active swap request already exists for these items', 409);
    }

    const swap = await Swap.create({
      requester: req.user._id,
      receiver: requestedItem.owner._id,
      offeredItem: offeredItemId,
      requestedItem: requestedItemId,
      offeredValue: offeredItem.estimatedValue,
      requestedValue: requestedItem.estimatedValue,
      message: message || '',
    });

    const populated = await swap.populate([
      { path: 'requester', select: 'name profileImage city' },
      { path: 'receiver', select: 'name profileImage city' },
      { path: 'offeredItem', select: 'title images estimatedValue category condition' },
      { path: 'requestedItem', select: 'title images estimatedValue category condition' },
    ]);

    // Send notification
    await notifySwapRequest(requestedItem.owner._id, req.user.name, requestedItem.title, swap._id);

    res.status(201).json({
      success: true,
      message: 'Swap request sent successfully',
      data: { swap: populated },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all swaps for current user
// @route   GET /api/swaps
exports.getSwaps = async (req, res, next) => {
  try {
    const { status, type } = req.query;
    const filter = {
      $or: [{ requester: req.user._id }, { receiver: req.user._id }],
    };

    if (status) filter.status = status;
    if (type === 'incoming') {
      delete filter.$or;
      filter.receiver = req.user._id;
    } else if (type === 'sent') {
      delete filter.$or;
      filter.requester = req.user._id;
    }

    const swaps = await Swap.find(filter)
      .populate('requester', 'name profileImage city')
      .populate('receiver', 'name profileImage city')
      .populate('offeredItem', 'title images estimatedValue category condition status')
      .populate('requestedItem', 'title images estimatedValue category condition status')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: { swaps } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single swap
// @route   GET /api/swaps/:id
exports.getSwap = async (req, res, next) => {
  try {
    const swap = await Swap.findById(req.params.id)
      .populate('requester', 'name profileImage city state email')
      .populate('receiver', 'name profileImage city state email')
      .populate('offeredItem')
      .populate('requestedItem');

    if (!swap) {
      throw new AppError('Swap not found', 404);
    }

    // IDOR check: only participants can view
    if (swap.requester._id.toString() !== req.user._id.toString() && swap.receiver._id.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
      throw new AppError('Not authorized to view this swap', 403);
    }

    const fairness = calculateFairness(swap.offeredValue, swap.requestedValue);

    res.json({ success: true, data: { swap, fairness } });
  } catch (error) {
    next(error);
  }
};

// Helper: check if replica set is available for transactions
const canUseTransactions = async () => {
  try {
    const admin = mongoose.connection.db.admin();
    const info = await admin.replSetGetStatus();
    return !!info;
  } catch {
    return false;
  }
};

// Core accept logic (reusable with or without session)
const _acceptSwapLogic = async (swapId, userId, sessionOrNull) => {
  const opts = sessionOrNull ? { session: sessionOrNull } : {};
  const swap = sessionOrNull
    ? await Swap.findById(swapId).session(sessionOrNull)
    : await Swap.findById(swapId);
  if (!swap) throw new AppError('Swap not found', 404);

  if (swap.receiver.toString() !== userId.toString()) {
    throw new AppError('Only the receiver can accept a swap', 403);
  }
  if (!VALID_TRANSITIONS[swap.status]?.includes('ACCEPTED')) {
    throw new AppError(`Cannot accept a swap with status: ${swap.status}`, 409);
  }

  const [offeredItem, requestedItem] = await Promise.all([
    sessionOrNull ? Listing.findById(swap.offeredItem).session(sessionOrNull) : Listing.findById(swap.offeredItem),
    sessionOrNull ? Listing.findById(swap.requestedItem).session(sessionOrNull) : Listing.findById(swap.requestedItem),
  ]);

  if (!offeredItem || offeredItem.status !== 'AVAILABLE') throw new AppError('Offered item is no longer available', 409);
  if (!requestedItem || requestedItem.status !== 'AVAILABLE') throw new AppError('Requested item is no longer available', 409);

  offeredItem.status = 'PENDING_SWAP';
  requestedItem.status = 'PENDING_SWAP';
  await offeredItem.save(opts);
  await requestedItem.save(opts);

  swap.status = 'ACCEPTED';
  swap.acceptedAt = new Date();
  await swap.save(opts);

  await Swap.updateMany(
    {
      _id: { $ne: swap._id },
      status: { $in: ['PENDING', 'NEGOTIATING'] },
      $or: [
        { offeredItem: { $in: [swap.offeredItem, swap.requestedItem] } },
        { requestedItem: { $in: [swap.offeredItem, swap.requestedItem] } },
      ],
    },
    { status: 'CANCELLED', cancelledAt: new Date() },
    opts
  );
};

// @desc    Accept swap (ACID Transaction when available)
// @route   PATCH /api/swaps/:id/accept
exports.acceptSwap = async (req, res, next) => {
  try {
    const useTransaction = await canUseTransactions();

    if (useTransaction) {
      const session = await mongoose.startSession();
      try {
        await session.withTransaction(async () => {
          await _acceptSwapLogic(req.params.id, req.user._id, session);
        });
      } finally {
        session.endSession();
      }
    } else {
      await _acceptSwapLogic(req.params.id, req.user._id, null);
    }

    const swap = await Swap.findById(req.params.id).populate('receiver', 'name');
    await notifySwapAccepted(swap.requester, swap.receiver.name, swap._id);

    const populated = await Swap.findById(req.params.id)
      .populate('requester', 'name profileImage city')
      .populate('receiver', 'name profileImage city')
      .populate('offeredItem', 'title images estimatedValue')
      .populate('requestedItem', 'title images estimatedValue');

    res.json({ success: true, message: 'Swap accepted!', data: { swap: populated } });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject swap
// @route   PATCH /api/swaps/:id/reject
exports.rejectSwap = async (req, res, next) => {
  try {
    const swap = await Swap.findById(req.params.id);
    if (!swap) throw new AppError('Swap not found', 404);

    if (swap.receiver.toString() !== req.user._id.toString()) {
      throw new AppError('Only the receiver can reject a swap', 403);
    }

    if (!VALID_TRANSITIONS[swap.status]?.includes('REJECTED')) {
      throw new AppError(`Cannot reject a swap with status: ${swap.status}`, 409);
    }

    swap.status = 'REJECTED';
    await swap.save();

    const requesterUser = await User.findById(swap.requester);
    await notifySwapRejected(swap.requester, req.user.name, swap._id);

    res.json({ success: true, message: 'Swap rejected', data: { swap } });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel swap
// @route   PATCH /api/swaps/:id/cancel
exports.cancelSwap = async (req, res, next) => {
  try {
    const swap = await Swap.findById(req.params.id);
    if (!swap) throw new AppError('Swap not found', 404);

    // Both requester and receiver can cancel
    const isParticipant = swap.requester.toString() === req.user._id.toString() || swap.receiver.toString() === req.user._id.toString();
    if (!isParticipant && req.user.role !== 'ADMIN') {
      throw new AppError('Not authorized to cancel this swap', 403);
    }

    if (!VALID_TRANSITIONS[swap.status]?.includes('CANCELLED')) {
      throw new AppError(`Cannot cancel a swap with status: ${swap.status}`, 409);
    }

    // If accepted, release the locked items
    if (swap.status === 'ACCEPTED') {
      await Listing.updateMany(
        { _id: { $in: [swap.offeredItem, swap.requestedItem] }, status: 'PENDING_SWAP' },
        { status: 'AVAILABLE' }
      );
    }

    swap.status = 'CANCELLED';
    swap.cancelledAt = new Date();
    await swap.save();

    const otherUserId = swap.requester.toString() === req.user._id.toString() ? swap.receiver : swap.requester;
    await notifySwapCancelled(otherUserId, req.user.name, swap._id);

    res.json({ success: true, message: 'Swap cancelled', data: { swap } });
  } catch (error) {
    next(error);
  }
};

// Core complete logic (reusable with or without session)
const _completeSwapLogic = async (swapId, userId, sessionOrNull) => {
  const opts = sessionOrNull ? { session: sessionOrNull } : {};
  const swap = sessionOrNull
    ? await Swap.findById(swapId).session(sessionOrNull)
    : await Swap.findById(swapId);
  if (!swap) throw new AppError('Swap not found', 404);

  const isParticipant = swap.requester.toString() === userId.toString() || swap.receiver.toString() === userId.toString();
  if (!isParticipant) throw new AppError('Not authorized to complete this swap', 403);
  if (swap.status !== 'ACCEPTED') throw new AppError('Only accepted swaps can be completed', 409);

  await Listing.updateMany(
    { _id: { $in: [swap.offeredItem, swap.requestedItem] } },
    { status: 'SWAPPED' },
    opts
  );
  await User.updateMany(
    { _id: { $in: [swap.requester, swap.receiver] } },
    { $inc: { successfulSwaps: 1 } },
    opts
  );

  swap.status = 'COMPLETED';
  swap.completedAt = new Date();
  await swap.save(opts);
};

// @desc    Complete swap (ACID Transaction when available)
// @route   PATCH /api/swaps/:id/complete
exports.completeSwap = async (req, res, next) => {
  try {
    const useTransaction = await canUseTransactions();

    if (useTransaction) {
      const session = await mongoose.startSession();
      try {
        await session.withTransaction(async () => {
          await _completeSwapLogic(req.params.id, req.user._id, session);
        });
      } finally {
        session.endSession();
      }
    } else {
      await _completeSwapLogic(req.params.id, req.user._id, null);
    }

    const swap = await Swap.findById(req.params.id);
    const requester = await User.findById(swap.requester);
    const receiver = await User.findById(swap.receiver);
    await notifySwapCompleted(swap.requester, receiver.name, swap._id);
    await notifySwapCompleted(swap.receiver, requester.name, swap._id);

    const populated = await Swap.findById(req.params.id)
      .populate('requester', 'name profileImage city')
      .populate('receiver', 'name profileImage city')
      .populate('offeredItem', 'title images estimatedValue')
      .populate('requestedItem', 'title images estimatedValue');

    res.json({ success: true, message: 'Swap completed!', data: { swap: populated } });
  } catch (error) {
    next(error);
  }
};

// @desc    Negotiate swap (move to NEGOTIATING)
// @route   PATCH /api/swaps/:id/negotiate
exports.negotiateSwap = async (req, res, next) => {
  try {
    const swap = await Swap.findById(req.params.id);
    if (!swap) throw new AppError('Swap not found', 404);

    const isParticipant = swap.requester.toString() === req.user._id.toString() || swap.receiver.toString() === req.user._id.toString();
    if (!isParticipant) throw new AppError('Not authorized', 403);

    if (!VALID_TRANSITIONS[swap.status]?.includes('NEGOTIATING')) {
      throw new AppError(`Cannot negotiate a swap with status: ${swap.status}`, 409);
    }

    swap.status = 'NEGOTIATING';
    swap.negotiationStartedAt = new Date();
    await swap.save();

    res.json({ success: true, data: { swap } });
  } catch (error) {
    next(error);
  }
};
