const express = require('express');
const router = express.Router();
const { getAllRooms, getRoomsByType, updateRoomPrice } = require('../controllers/roomController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');

router.get('/', getAllRooms);
router.get('/:type', getRoomsByType);
router.put('/:type/price', protect, adminOnly, updateRoomPrice);

module.exports = router;
