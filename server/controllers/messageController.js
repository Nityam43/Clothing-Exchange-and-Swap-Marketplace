const Message = require('../models/Message');
const Swap = require('../models/Swap');
const sanitizeHtml = require('sanitize-html');
const { AppError } = require('../middleware/errorMiddleware');
const { notifyNewMessage } = require('../services/notificationService');

// @desc    Get all conversations/active negotiation channels for current user
// @route   GET /api/swaps/conversations
exports.getConversations = async (req, res, next) => {
  try {
    const swaps = await Swap.find({
      $or: [{ requester: req.user._id }, { receiver: req.user._id }],
    })
      .populate('requester', 'name profileImage city state')
      .populate('receiver', 'name profileImage city state')
      .populate('offeredItem', 'title images estimatedValue category size condition')
      .populate('requestedItem', 'title images estimatedValue category size condition')
      .sort({ updatedAt: -1 })
      .lean();

    // Get last message and unread count for each swap
    const conversations = await Promise.all(
      swaps.map(async (swap) => {
        const lastMessage = await Message.findOne({ swap: swap._id })
          .sort({ createdAt: -1 })
          .lean();
        
        const unreadCount = await Message.countDocuments({
          swap: swap._id,
          receiver: req.user._id,
          read: false,
        });

        const otherUser = swap.requester?._id?.toString() === req.user._id.toString() 
          ? swap.receiver 
          : swap.requester;

        return {
          ...swap,
          otherUser,
          lastMessage,
          unreadCount,
        };
      })
    );

    res.json({ success: true, data: { conversations } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages for a swap
// @route   GET /api/swaps/:swapId/messages
exports.getMessages = async (req, res, next) => {
  try {
    const swap = await Swap.findById(req.params.swapId);
    if (!swap) throw new AppError('Swap not found', 404);

    // IDOR check
    const isParticipant = swap.requester.toString() === req.user._id.toString() || swap.receiver.toString() === req.user._id.toString();
    if (!isParticipant && req.user.role !== 'ADMIN') {
      throw new AppError('Not authorized to view these messages', 403);
    }

    const messages = await Message.find({ swap: req.params.swapId })
      .populate('sender', 'name profileImage')
      .populate('receiver', 'name profileImage')
      .sort({ createdAt: 1 });

    // Mark unread messages as read
    await Message.updateMany(
      { swap: req.params.swapId, receiver: req.user._id, read: false },
      { read: true }
    );

    res.json({ success: true, data: { messages } });
  } catch (error) {
    next(error);
  }
};

// @desc    Send message
// @route   POST /api/swaps/:swapId/messages
exports.sendMessage = async (req, res, next) => {
  try {
    const swap = await Swap.findById(req.params.swapId);
    if (!swap) throw new AppError('Swap not found', 404);

    // Cannot message on cancelled/completed swaps
    if (['CANCELLED', 'COMPLETED', 'REJECTED'].includes(swap.status)) {
      throw new AppError('Cannot send messages on a closed swap', 409);
    }

    const isParticipant = swap.requester.toString() === req.user._id.toString() || swap.receiver.toString() === req.user._id.toString();
    if (!isParticipant) {
      throw new AppError('Not authorized to message in this swap', 403);
    }

    const receiverId = swap.requester.toString() === req.user._id.toString() ? swap.receiver : swap.requester;

    // Sanitize message
    const sanitizedMessage = sanitizeHtml(req.body.message, {
      allowedTags: [],
      allowedAttributes: {},
    });

    if (!sanitizedMessage || sanitizedMessage.trim().length === 0) {
      throw new AppError('Message content is required', 422);
    }

    const message = await Message.create({
      swap: req.params.swapId,
      sender: req.user._id,
      receiver: receiverId,
      message: sanitizedMessage.trim(),
    });

    const populated = await message.populate('sender', 'name profileImage');

    // Move swap to NEGOTIATING if it was PENDING
    if (swap.status === 'PENDING') {
      swap.status = 'NEGOTIATING';
      swap.negotiationStartedAt = new Date();
      await swap.save();
    }

    // Notify receiver
    await notifyNewMessage(receiverId, req.user.name, swap._id);

    res.status(201).json({
      success: true,
      data: { message: populated },
    });
  } catch (error) {
    next(error);
  }
};
