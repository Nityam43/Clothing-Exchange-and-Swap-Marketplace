const router = require('express').Router();
const { getUserProfile, updateProfile, getMyListings, getMySwaps } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/me/listings', protect, getMyListings);
router.get('/me/swaps', protect, getMySwaps);
router.get('/:id', getUserProfile);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);

module.exports = router;
