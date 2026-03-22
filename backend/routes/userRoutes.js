const express = require('express');
const router = express.Router();
const { getMe, updateMe, getAllUsers, updateUserRole } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');

router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
router.get('/', protect, adminOnly, getAllUsers);
router.put('/:id/role', protect, adminOnly, updateUserRole);

module.exports = router;
