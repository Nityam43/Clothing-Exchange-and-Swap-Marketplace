const User = require('../models/User');
const Listing = require('../models/Listing');
const Swap = require('../models/Swap');
const Report = require('../models/Report');
const { AppError } = require('../middleware/errorMiddleware');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const [totalUsers, activeUsers, totalListings, availableListings, totalSwaps, completedSwaps, pendingReports] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      Listing.countDocuments(),
      Listing.countDocuments({ status: 'AVAILABLE' }),
      Swap.countDocuments(),
      Swap.countDocuments({ status: 'COMPLETED' }),
      Report.countDocuments({ status: 'OPEN' }),
    ]);

    // Category breakdown
    const categoryStats = await Listing.aggregate([
      { $match: { status: { $ne: 'REMOVED' } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Swap status breakdown
    const swapStats = await Swap.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Recent activity: listings per day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyListings = await Listing.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const conversionRate = totalSwaps > 0 ? Math.round((completedSwaps / totalSwaps) * 100) : 0;

    res.json({
      success: true,
      data: {
        stats: { totalUsers, activeUsers, totalListings, availableListings, totalSwaps, completedSwaps, pendingReports, conversionRate },
        categoryStats,
        swapStats,
        dailyListings,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
exports.getUsers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).lean(),
      User.countDocuments(filter),
    ]);

    res.json({ success: true, data: { users, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } } });
  } catch (error) {
    next(error);
  }
};

// @desc    Suspend user
// @route   PATCH /api/admin/users/:id/suspend
exports.suspendUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError('User not found', 404);
    if (user.role === 'ADMIN') throw new AppError('Cannot suspend an admin', 400);
    user.isActive = false;
    await user.save();
    res.json({ success: true, message: 'User suspended', data: { user } });
  } catch (error) {
    next(error);
  }
};

// @desc    Activate user
// @route   PATCH /api/admin/users/:id/activate
exports.activateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError('User not found', 404);
    user.isActive = true;
    await user.save();
    res.json({ success: true, message: 'User activated', data: { user } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get admin listings
// @route   GET /api/admin/listings
exports.getAdminListings = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (search) filter.$text = { $search: search };
    if (status) filter.status = status;

    const [listings, total] = await Promise.all([
      Listing.find(filter).populate('owner', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).lean(),
      Listing.countDocuments(filter),
    ]);

    res.json({ success: true, data: { listings, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } } });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove listing (admin)
// @route   DELETE /api/admin/listings/:id
exports.removeListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) throw new AppError('Listing not found', 404);
    listing.status = 'REMOVED';
    await listing.save();
    res.json({ success: true, message: 'Listing removed by admin' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get admin swaps
// @route   GET /api/admin/swaps
exports.getAdminSwaps = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const [swaps, total] = await Promise.all([
      Swap.find(filter)
        .populate('requester', 'name email')
        .populate('receiver', 'name email')
        .populate('offeredItem', 'title')
        .populate('requestedItem', 'title')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .lean(),
      Swap.countDocuments(filter),
    ]);

    res.json({ success: true, data: { swaps, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports
// @route   GET /api/admin/reports
exports.getReports = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const [reports, total] = await Promise.all([
      Report.find(filter)
        .populate('reporter', 'name email')
        .populate('reportedUser', 'name email')
        .populate('listing', 'title')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .lean(),
      Report.countDocuments(filter),
    ]);

    res.json({ success: true, data: { reports, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update report status
// @route   PATCH /api/admin/reports/:id
exports.updateReport = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) throw new AppError('Report not found', 404);

    if (status) report.status = status;
    if (adminNote) report.adminNote = adminNote;
    await report.save();

    res.json({ success: true, message: 'Report updated', data: { report } });
  } catch (error) {
    next(error);
  }
};
