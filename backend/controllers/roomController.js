const Room = require('../models/Room');
const { checkAvailability, ROOM_CONFIG } = require('../services/bookingService');

// GET /api/rooms — Get all rooms (grouped by type with availability summary)
const getAllRooms = async (req, res) => {
  const { checkIn, checkOut } = req.query;

  const rooms = await Room.aggregate([
    {
      $group: {
        _id: '$type',
        pricePerNight: { $first: '$pricePerNight' },
        amenities: { $first: '$amenities' },
        images: { $first: '$images' },
        description: { $first: '$description' },
        maxGuests: { $first: '$maxGuests' },
        count: { $sum: 1 },
      },
    },
  ]);

  // Attach live availability if dates are provided
  const result = await Promise.all(
    rooms.map(async (room) => {
      let availabilityInfo = null;
      if (checkIn && checkOut) {
        availabilityInfo = await checkAvailability(room._id, checkIn, checkOut);
      } else {
        availabilityInfo = { totalRooms: ROOM_CONFIG[room._id]?.total || 0 };
      }
      return { ...room, type: room._id, ...availabilityInfo };
    })
  );

  res.json({ success: true, data: result });
};

// GET /api/rooms/:type — Get rooms by type with availability
const getRoomsByType = async (req, res) => {
  const { type } = req.params;
  const { checkIn, checkOut } = req.query;

  const room = await Room.findOne({ type });
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room type not found' });
  }

  let availability = null;
  if (checkIn && checkOut) {
    availability = await checkAvailability(type, checkIn, checkOut);
  }

  res.json({
    success: true,
    data: {
      type: room.type,
      pricePerNight: room.pricePerNight,
      amenities: room.amenities,
      images: room.images,
      description: room.description,
      maxGuests: room.maxGuests,
      totalRooms: ROOM_CONFIG[type]?.total || 0,
      ...availability,
    },
  });
};

// PUT /api/rooms/:type/price — Admin: update room price
const updateRoomPrice = async (req, res) => {
  const { type } = req.params;
  const { pricePerNight } = req.body;

  if (!pricePerNight || pricePerNight <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid price' });
  }

  const updated = await Room.updateMany({ type }, { $set: { pricePerNight } });

  res.json({ success: true, message: `Price updated for all ${type} rooms`, data: updated });
};

module.exports = { getAllRooms, getRoomsByType, updateRoomPrice };
