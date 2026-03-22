const User = require('../models/User');

// GET /api/users/me — Get current user profile
const getMe = async (req, res) => {
  res.json({ success: true, data: req.user });
};

// PUT /api/users/me — Update user profile (name only)
const updateMe = async (req, res) => {
  const { name } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name },
    { new: true, runValidators: true }
  );
  res.json({ success: true, data: user });
};

// GET /api/users — Admin: list all users
const getAllUsers = async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, data: users });
};

// PUT /api/users/:id/role — Admin: update user role
const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Role must be user or admin' });
  }

  const user = await User.findByIdAndUpdate(id, { role }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  res.json({ success: true, data: user });
};

module.exports = { getMe, updateMe, getAllUsers, updateUserRole };
