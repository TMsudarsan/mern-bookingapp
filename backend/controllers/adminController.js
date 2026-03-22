const Booking = require('../models/Booking');
const User = require('../models/User');

// GET /api/admin/analytics — Revenue + booking stats
const getAnalytics = async (req, res) => {
  const [totalBookings, confirmedBookings, cancelledBookings, revenueResult, userCount] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'pending'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    User.countDocuments({ role: 'user' }),
  ]);

  // Monthly revenue (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyRevenue = await Booking.aggregate([
    { $match: { status: 'confirmed', createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        bookings: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Room type breakdown
  const roomTypeStats = await Booking.aggregate([
    { $match: { status: { $in: ['confirmed', 'pending'] } } },
    {
      $group: {
        _id: '$roomType',
        count: { $sum: 1 },
        revenue: { $sum: '$totalPrice' },
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      totalRevenue: revenueResult[0]?.total || 0,
      totalUsers: userCount,
      monthlyRevenue,
      roomTypeStats,
    },
  });
};

module.exports = { getAnalytics };
