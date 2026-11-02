const router = require('express').Router();
const { createSwap, getSwaps, getSwap, acceptSwap, rejectSwap, cancelSwap, completeSwap, negotiateSwap } = require('../controllers/swapController');
const { getConversations, getMessages, sendMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createSwap);
router.get('/', protect, getSwaps);
router.get('/conversations', protect, getConversations);
router.get('/:id', protect, getSwap);
router.patch('/:id/accept', protect, acceptSwap);
router.patch('/:id/reject', protect, rejectSwap);
router.patch('/:id/cancel', protect, cancelSwap);
router.patch('/:id/complete', protect, completeSwap);
router.patch('/:id/negotiate', protect, negotiateSwap);

// Chat messages nested under swaps
router.get('/:swapId/messages', protect, getMessages);
router.post('/:swapId/messages', protect, sendMessage);

module.exports = router;
