const express = require('express');
const router = express.Router();
const { createReview, getReviewsByRoomType } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createReview);
router.get('/:roomType', getReviewsByRoomType);

module.exports = router;
