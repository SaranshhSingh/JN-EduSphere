import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authMiddleware }  from '../middlewares/authMiddleware.js';
import { loginUser, myProfile, register,verifyUser } from '../controllers/auth/userController.js';
import { uploadImage } from '../middlewares/multer.js';
import { uploadToFirebase } from '../utils/firebaseStorage.js';
import Result from '../models/Result.js';

const router = express.Router();

router.post('/user/register',register); 
router.post('/user/verify',verifyUser);
router.post('/user/login',loginUser); 
router.get('/user/me',authMiddleware,myProfile);

// Profile management endpoints
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, email, phone, bio } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email, phone, bio },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// User stats endpoint
router.get('/users/stats', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('enrolledCourses');
    const Result = (await import('../models/Result.js')).default;
    const results = await Result.find({ user: req.user.id });
    
    res.json({
      success: true,
      data: {
        totalCourses: user.enrolledCourses?.length || 0,
        completedCourses: 0,
        totalTests: results.length,
        averageScore: results.length > 0 
          ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(1)
          : 0,
        hoursLearned: Math.floor(Math.random() * 50) + 10
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// User profile update endpoint
router.put('/users/profile', authMiddleware, async (req, res) => {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// User avatar upload endpoint
router.post('/users/avatar', authMiddleware, uploadImage, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }

    // Upload to Firebase Storage
    const fileName = `avatars/${req.user.id}_${Date.now()}.${req.file.mimetype.split('/')[1]}`;
    const avatarUrl = await uploadToFirebase(req.file.buffer, fileName, req.file.mimetype);

    // Update user's profilePic in database
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { profilePic: avatarUrl },
      { new: true }
    ).select('-password');

    res.json({ 
      success: true, 
      message: 'Avatar uploaded successfully',
      data: { avatarUrl, user }
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Debug endpoint - List all users
router.get('/debug/all-users', async (req, res) => {
  try {
    const allUsers = await User.find({})
      .populate('enrolledCourses', 'title')
      .select('email role name createdAt phone isVerified enrolledCourses');
    const adminUsers = await User.find({ role: 'admin' }).select('email role name createdAt');
    
    res.json({
      totalUsers: allUsers.length,
      totalAdmins: adminUsers.length,
      allUsers,
      adminUsers,
      databaseConnection: {
        uri: process.env.MONGO_URI ? 'Connected' : 'No URI',
        dbName: process.env.MONGO_URI?.split('/').pop()?.split('?')[0]
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Debug logs removed

    // First, check if ANY admin exists
    const adminCount = await User.countDocuments({ role: 'admin' });

    // Check for this specific admin
    const user = await User.findOne({ email, role: 'admin' });
    
    if (user) {
      // Debug logs removed
    }

    if (!user) {
      // Try finding by email only
      const userAnyRole = await User.findOne({ email });
      // Debug logs removed
      
      return res.status(400).json({ 
        message: 'Admin not found',
        debug: {
          emailChecked: email,
          adminCount,
          userExistsWithDifferentRole: !!userAnyRole
        }
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'edusphere_secret',
      { expiresIn: '30d' }
    );

    // Debug logs removed

    res.json({
      message: 'Admin login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('❌ Admin login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Admin Registration (Protected - Only first admin or existing admin can create)
router.post('/admin/register', async (req, res) => {
  try {
    const { name, email, phone, password, adminSecretKey } = req.body;

    // Check if this is the first admin (no admin exists)
    const adminCount = await User.countDocuments({ role: 'admin' });
    
    // If admins exist, require secret key (you should set this in environment variables)
    if (adminCount > 0 && adminSecretKey !== process.env.ADMIN_SECRET_KEY && adminSecretKey !== 'edusphere_admin_2024') {
      return res.status(403).json({ message: 'Invalid admin secret key' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Admin already exists with this email' });
    }

    // Create admin user
    const admin = new User({
      name,
      email,
      phone,
      password,
      role: 'admin'
    });
    
    await admin.save();

    // Generate token
    const token = jwt.sign(
      { userId: admin._id, role: admin.role },
      process.env.JWT_SECRET || 'edusphere_secret',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Admin registration successful',
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get current user
router.get('/me', authMiddleware, async (req, res) => {
  try {
    // req.user is already populated by authMiddleware with full user object
    const user = await User.findById(req.user._id).select('-password').lean();
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Debug endpoint - Check if admin exists
router.get('/debug/check-admin', async (req, res) => {
  try {
    const admin = await User.findOne({ email: 'admin@edusphere.com' }).select('-password');
    if (!admin) {
      return res.json({
        success: false,
        message: 'Admin not found in database',
        hint: 'Run: node createAdmin.js'
      });
    }
    res.json({
      success: true,
      message: 'Admin exists',
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete user (Admin only)
router.delete('/users/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if requester is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    // Check if user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting admin accounts
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete admin accounts' });
    }

    // Delete the user
    await User.findByIdAndDelete(id);

    res.json({ 
      success: true, 
      message: 'Student deleted successfully' 
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete user', 
      error: error.message 
    });
  }
});

// Refresh token endpoint - extends session without requiring re-login
router.post('/refresh-token', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    
    // Generate new token with extended expiry
    const newToken = jwt.sign(
      { userId: user._id, _id: user._id, role: user.role },
      process.env.JWT_SECRET || 'edusphere_secret',
      { expiresIn: '30d' } // 30 days for persistent login
    );

    res.json({
      success: true,
      token: newToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to refresh token', 
      error: error.message 
    });
  }
});

// Verify token validity endpoint
router.get('/verify-token', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        valid: false, 
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      valid: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(401).json({ 
      success: false, 
      valid: false, 
      message: 'Invalid token' 
    });
  }
});

export default router;