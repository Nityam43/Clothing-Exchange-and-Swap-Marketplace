const router = require('express').Router();
const {
  getDashboard,
  getUsers,
  suspendUser,
  activateUser,
  getAdminListings,
  removeListing,
  getAdminSwaps,
  getReports,
  updateReport,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All routes here are protected and require admin role
router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);

router.get('/users', getUsers);
router.patch('/users/:id/suspend', suspendUser);
router.patch('/users/:id/activate', activateUser);

router.get('/listings', getAdminListings);
router.delete('/listings/:id', removeListing);

router.get('/swaps', getAdminSwaps);

router.get('/reports', getReports);
router.patch('/reports/:id', updateReport);

module.exports = router;
