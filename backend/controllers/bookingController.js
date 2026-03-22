const Booking = require('../models/Booking');
const {
  checkAvailability,
  calculatePrice,
  validateBookingInput,
} = require('../services/bookingService');

// POST /api/bookings — Create a booking
const createBooking = async (req, res) => {
  const { roomType, checkIn, checkOut, guests, contactNumber, specialRequests } = req.body;
  const clerkUserId = req.clerkUserId;

  // Validate input
  const errors = validateBookingInput(roomType, checkIn, checkOut, guests, contactNumber);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }

  // Check availability
  const availability = await checkAvailability(roomType, checkIn, checkOut);
  if (!availability.isAvailable) {
    return res.status(409).json({
      success: false,
      message: `No ${roomType} rooms available for the selected dates.`,
    });
  }

  // Calculate price
  const { pricePerNight, nights, totalPrice } = await calculatePrice(roomType, checkIn, checkOut);

  const booking = await Booking.create({
    clerkUserId,
    user: req.user._id,
    roomType,
    checkIn: new Date(checkIn),
    checkOut: new Date(checkOut),
    guests,
    totalPrice,
    contactNumber,
    specialRequests,
    status: 'pending',
    paymentStatus: 'unpaid',
  });

  res.status(201).json({
    success: true,
    data: {
      ...booking.toObject(),
      pricePerNight,
      nights,
    },
  });
};

// GET /api/bookings/user — Get bookings for the logged-in user
const getUserBookings = async (req, res) => {
  const bookings = await Booking.find({ clerkUserId: req.clerkUserId }).sort({ createdAt: -1 });
  res.json({ success: true, data: bookings });
};

// GET /api/bookings/admin — Get all bookings (admin only)
const getAllBookings = async (req, res) => {
  const { status, roomType, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (roomType) filter.roomType = roomType;

  const bookings = await Booking.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  const total = await Booking.countDocuments(filter);

  res.json({ success: true, data: bookings, total, page: parseInt(page) });
};

// PUT /api/bookings/:id/status — Update booking status (admin)
const updateBookingStatus = async (req, res) => {
  const { id } = req.params;
  const { status, paymentStatus } = req.body;

  const validStatuses = ['pending', 'confirmed', 'cancelled'];
  const validPayments = ['unpaid', 'paid', 'refunded'];

  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }
  if (paymentStatus && !validPayments.includes(paymentStatus)) {
    return res.status(400).json({ success: false, message: 'Invalid payment status' });
  }

  const update = {};
  if (status) update.status = status;
  if (paymentStatus) update.paymentStatus = paymentStatus;

  const booking = await Booking.findByIdAndUpdate(id, update, { new: true }).populate('user', 'name email');

  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }

  res.json({ success: true, data: booking });
};

// GET /api/bookings/availability — Check availability for a date range
const checkRoomAvailability = async (req, res) => {
  const { roomType, checkIn, checkOut } = req.query;

  if (!roomType || !checkIn || !checkOut) {
    return res.status(400).json({ success: false, message: 'roomType, checkIn, and checkOut are required.' });
  }

  const availability = await checkAvailability(roomType, checkIn, checkOut);
  let pricing = null;
  if (availability.isAvailable) {
    pricing = await calculatePrice(roomType, checkIn, checkOut);
  }

  res.json({ success: true, data: { ...availability, ...pricing } });
};

module.exports = { createBooking, getUserBookings, getAllBookings, updateBookingStatus, checkRoomAvailability };
