const Booking = require('../models/Booking');
const Room = require('../models/Room');

const ROOM_CONFIG = {
  Single: { total: 20, maxGuests: 2 },
  Double: { total: 30, maxGuests: 4 },
  Family: { total: 10, maxGuests: 6 },
};

/**
 * Count how many rooms of a given type are booked for a date range (overlap check).
 * Overlap condition: checkIn < existingCheckOut AND checkOut > existingCheckIn
 */
const countBookedRooms = async (roomType, checkIn, checkOut, excludeBookingId = null) => {
  const query = {
    roomType,
    status: { $in: ['pending', 'confirmed'] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return await Booking.countDocuments(query);
};

/**
 * Check availability: returns { available, totalRooms, bookedRooms }
 */
const checkAvailability = async (roomType, checkIn, checkOut, excludeBookingId = null) => {
  const config = ROOM_CONFIG[roomType];
  if (!config) throw new Error(`Invalid room type: ${roomType}`);

  const bookedRooms = await countBookedRooms(roomType, checkIn, checkOut, excludeBookingId);
  const available = config.total - bookedRooms;

  return {
    available,
    totalRooms: config.total,
    bookedRooms,
    isAvailable: available > 0,
  };
};

/**
 * Calculate total price based on room type and number of nights.
 */
const calculatePrice = async (roomType, checkIn, checkOut) => {
  // Get base price from Room collection (single representative room per type)
  const room = await Room.findOne({ type: roomType });
  if (!room) throw new Error(`Room type ${roomType} not found`);

  const msPerDay = 1000 * 60 * 60 * 24;
  const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / msPerDay);
  if (nights <= 0) throw new Error('checkOut must be after checkIn');

  return {
    pricePerNight: room.pricePerNight,
    nights,
    totalPrice: room.pricePerNight * nights,
  };
};

/**
 * Validate booking input:
 * - checkIn < checkOut
 * - guests within room limit
 * - checkIn not in the past
 */
const validateBookingInput = (roomType, checkIn, checkOut, guests, contactNumber) => {
  const errors = [];
  const config = ROOM_CONFIG[roomType];

  if (!config) errors.push(`Invalid room type. Must be Single, Double, or Family.`);

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (isNaN(checkInDate) || isNaN(checkOutDate)) errors.push('Invalid dates provided.');
  else {
    if (checkInDate < now) errors.push('Check-in date cannot be in the past.');
    if (checkInDate >= checkOutDate) errors.push('Check-out must be after check-in.');
  }

  if (config && guests > config.maxGuests) {
    errors.push(`Max guests for ${roomType} room is ${config.maxGuests}.`);
  }
  if (guests < 1) errors.push('At least 1 guest is required.');

  if (!contactNumber || contactNumber.trim().length < 5) {
    errors.push('A valid contact number is required.');
  }

  return errors;
};

module.exports = { checkAvailability, calculatePrice, validateBookingInput, ROOM_CONFIG };
