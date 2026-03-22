const { getAuth, clerkClient } = require('@clerk/express');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    console.log('--- Auth Middleware ---');
    console.log('Authorization Header:', req.headers.authorization ? 'Present' : 'Missing');
    
    // Validate Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('Error: Missing or invalid Authorization header format');
      return res.status(401).json({ message: 'Unauthorized: No or invalid token format provided' });
    }

    // Extract userId from Clerk token using getAuth(req)
    // clerkMiddleware() must be setup in index.js for this to work
    const auth = getAuth(req);
    const userId = auth.userId;

    if (!userId) {
      console.log('Error: No userId found in Clerk token');
      return res.status(401).json({ message: 'Unauthorized: Invalid token payload' });
    }

    console.log('Clerk User ID:', userId);

    // Fetch user details from Clerk
    const clerkUserObj = await clerkClient.users.getUser(userId);
    const email = clerkUserObj.emailAddresses[0]?.emailAddress || '';
    const name = `${clerkUserObj.firstName || ''} ${clerkUserObj.lastName || ''}`.trim() || 'Guest';

    console.log(`Syncing user to MongoDB: ${email}`);

    // Determine if this user should be an admin based on email
    const isAdminEmail = email === 'sudarsantm10@gmail.com';
    const targetRole = isAdminEmail ? 'admin' : 'user';

    // Prevent duplicate user creation (E11000) by checking clerkUserId and email separately
    let user = await User.findOne({ clerkUserId: userId });

    // If not found by clerkUserId, check by email
    if (!user && email) {
      user = await User.findOne({ email });
      if (user) {
        // User exists with this email, but different clerkUserId. 
        // Update their clerkUserId to the new one.
        console.log(`Found existing user by email. Updating clerkUserId to new one: ${userId}`);
        user.clerkUserId = userId;
        user.name = name;
        if (isAdminEmail && user.role !== 'admin') {
          user.role = 'admin';
        }
        await user.save();
      }
    }

    // If still no user found, create a brand new one
    if (!user) {
      console.log('User not found. Creating new user in DB.');
      user = await User.create({
        clerkUserId: userId,
        name,
        email,
        role: targetRole,
      });
    } else {
      // User exists and clerkUserId matched, just update name/email/role if changed
      let needsSave = false;
      if (user.email !== email || user.name !== name) {
        user.email = email;
        user.name = name;
        needsSave = true;
      }
      if (isAdminEmail && user.role !== 'admin') {
        user.role = 'admin';
        needsSave = true;
      }
      
      if (needsSave) {
        await user.save();
      }
    }

    console.log('User synced to DB successfully:', user._id);

    // Attach to request
    req.user = user;
    req.clerkUserId = userId;
    next();
  } catch (error) {
    console.error('Auth middleware error details:', error);
    return res.status(401).json({ message: `Unauthorized: ${error.message}` });
  }
};

module.exports = { protect };
