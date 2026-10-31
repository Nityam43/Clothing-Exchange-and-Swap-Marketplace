const Notification = require('../models/Notification');

/**
 * Create a notification for a user
 */
async function createNotification({ user, type, title, message, relatedSwap, relatedListing }) {
  try {
    await Notification.create({ user, type, title, message, relatedSwap, relatedListing });
  } catch (error) {
    console.error('Failed to create notification:', error.message);
  }
}

/**
 * Notify about new swap request
 */
async function notifySwapRequest(receiverId, requesterName, listingTitle, swapId) {
  await createNotification({
    user: receiverId,
    type: 'SWAP_REQUEST',
    title: 'New Swap Request',
    message: `${requesterName} wants to swap for your ${listingTitle}`,
    relatedSwap: swapId,
  });
}

/**
 * Notify about swap acceptance
 */
async function notifySwapAccepted(requesterId, receiverName, swapId) {
  await createNotification({
    user: requesterId,
    type: 'SWAP_ACCEPTED',
    title: 'Swap Accepted!',
    message: `${receiverName} accepted your swap request`,
    relatedSwap: swapId,
  });
}

/**
 * Notify about swap rejection
 */
async function notifySwapRejected(requesterId, receiverName, swapId) {
  await createNotification({
    user: requesterId,
    type: 'SWAP_REJECTED',
    title: 'Swap Rejected',
    message: `${receiverName} rejected your swap request`,
    relatedSwap: swapId,
  });
}

/**
 * Notify about swap completion
 */
async function notifySwapCompleted(userId, otherUserName, swapId) {
  await createNotification({
    user: userId,
    type: 'SWAP_COMPLETED',
    title: 'Swap Completed!',
    message: `Your swap with ${otherUserName} has been completed`,
    relatedSwap: swapId,
  });
}

/**
 * Notify about new message
 */
async function notifyNewMessage(receiverId, senderName, swapId) {
  await createNotification({
    user: receiverId,
    type: 'NEW_MESSAGE',
    title: 'New Message',
    message: `${senderName} sent you a message`,
    relatedSwap: swapId,
  });
}

/**
 * Notify about swap cancellation
 */
async function notifySwapCancelled(userId, otherUserName, swapId) {
  await createNotification({
    user: userId,
    type: 'SWAP_CANCELLED',
    title: 'Swap Cancelled',
    message: `Swap with ${otherUserName} has been cancelled`,
    relatedSwap: swapId,
  });
}

module.exports = {
  createNotification,
  notifySwapRequest,
  notifySwapAccepted,
  notifySwapRejected,
  notifySwapCompleted,
  notifyNewMessage,
  notifySwapCancelled,
};
