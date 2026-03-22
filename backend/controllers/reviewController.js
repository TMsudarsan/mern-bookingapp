const Review = require('../models/Review');
const Booking = require('../models/Booking');
const User = require('../models/User');

// POST /api/reviews — Submit a review (must have completed booking)
const createReview = async (req, res) => {
  const { bookingId, roomType, rating, comment } = req.body;
  const clerkUserId = req.clerkUserId;

  if (!bookingId || !roomType || !rating || !comment) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  // Verify booking belongs to user and is confirmed/completed
  const booking = await Booking.findOne({ _id: bookingId, clerkUserId });
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found.' });
  }
  if (booking.status === 'cancelled') {
    return res.status(400).json({ success: false, message: 'Cannot review a cancelled booking.' });
  }

  // Check duplicate review
  const existing = await Review.findOne({ clerkUserId, booking: bookingId });
  if (existing) {
    return res.status(409).json({ success: false, message: 'You have already reviewed this booking.' });
  }

  const review = await Review.create({
    clerkUserId,
    user: req.user._id,
    booking: bookingId,
    roomType,
    rating,
    comment,
  });

  res.status(201).json({ success: true, data: review });
};

// GET /api/reviews/:roomType — Get reviews for a room type with user names
const getReviewsByRoomType = async (req, res) => {
  const { roomType } = req.params;

  const reviews = await Review.find({ roomType })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(50);

  const totalRatings = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = reviews.length > 0 ? (totalRatings / reviews.length).toFixed(1) : 0;

  res.json({
    success: true,
    data: {
      reviews,
      averageRating: parseFloat(averageRating),
      totalReviews: reviews.length,
    },
  });
};

module.exports = { createReview, getReviewsByRoomType };
