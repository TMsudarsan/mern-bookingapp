const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    clerkUserId: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    roomType: {
      type: String,
      enum: ['Single', 'Double', 'Family'],
      required: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 500 },
  },
  { timestamps: true }
);

// One review per booking
reviewSchema.index({ clerkUserId: 1, booking: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
