const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    clerkUserId: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    roomType: {
      type: String,
      enum: ['Single', 'Double', 'Family'],
      required: true,
    },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded'],
      default: 'unpaid',
    },
    contactNumber: { type: String, required: true },
    specialRequests: { type: String },
  },
  { timestamps: true }
);

// TTL Index: Automatically delete bookings 3 months (90 days) after creation
bookingSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

module.exports = mongoose.model('Booking', bookingSchema);
