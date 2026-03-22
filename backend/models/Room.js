const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Single', 'Double', 'Family'],
      required: true,
    },
    roomNumber: { type: String, required: true, unique: true },
    totalRooms: { type: Number, default: 1 },
    pricePerNight: { type: Number, required: true },
    maxGuests: { type: Number, required: true },
    amenities: [{ type: String }],
    images: [{ type: String }],
    description: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
