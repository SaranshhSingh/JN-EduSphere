import OTP from '../models/OTP.js';
import User from '../models/User.js';
import { sendOTPEmail, sendWelcomeEmail } from '../utils/emailService.js';

/**
 * Generate 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send OTP for email verification
 * @route POST /api/otp/send
 * @access Public
 */
export const sendOTP = async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Check for recent OTP request (rate limiting)
    const recentOTP = await OTP.findOne({
      email,
      createdAt: { $gte: new Date(Date.now() - 60000) } // Within last 1 minute
    });

    if (recentOTP) {
      return res.status(429).json({
        success: false,
        message: 'Please wait 1 minute before requesting another OTP'
      });
    }

    // Generate OTP
    const otpCode = generateOTP();

    // Delete any existing OTPs for this email
    await OTP.deleteMany({ email });

    // Create new OTP record
    await OTP.create({
      email,
      otp: otpCode
    });

    // Send OTP email
    await sendOTPEmail(email, otpCode, name);

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully to your email',
      expiresIn: '10 minutes'
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP',
      error: error.message
    });
  }
};

/**
 * Verify OTP
 * @route POST /api/otp/verify
 * @access Public
 */
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Find OTP record
    const otpRecord = await OTP.findOne({ email: normalizedEmail });

    if (!otpRecord) {
      return res.status(404).json({
        success: false,
        message: 'No OTP found for this email. Please request a new one.'
      });
    }

    // Check if OTP is expired (10 minutes)
    const otpAge = Date.now() - otpRecord.createdAt.getTime();
    if (otpAge > 10 * 60 * 1000) {
      await OTP.deleteOne({ email: normalizedEmail });
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.'
      });
    }

    // Verify OTP
    if (otpRecord.otp !== otp.toString()) {
      // Increment attempts
      otpRecord.attempts += 1;
      await otpRecord.save();

      if (otpRecord.attempts >= 5) {
        await OTP.deleteOne({ email: normalizedEmail });
        return res.status(400).json({
          success: false,
          message: 'Too many failed attempts. Please request a new OTP.'
        });
      }

      return res.status(400).json({
        success: false,
        message: 'Invalid OTP',
        attemptsLeft: 5 - otpRecord.attempts
      });
    }

    // OTP verified successfully
    otpRecord.isVerified = true;
    await otpRecord.save();

    console.log('✅ OTP verified for:', normalizedEmail);

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      verified: true
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP',
      error: error.message
    });
  }
};

/**
 * Resend OTP
 * @route POST /api/otp/resend
 * @access Public
 */
export const resendOTP = async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Check for rate limiting
    const recentOTP = await OTP.findOne({
      email,
      createdAt: { $gte: new Date(Date.now() - 60000) } // Within last 1 minute
    });

    if (recentOTP) {
      return res.status(429).json({
        success: false,
        message: 'Please wait 1 minute before requesting another OTP',
        timeRemaining: Math.ceil((60000 - (Date.now() - recentOTP.createdAt.getTime())) / 1000)
      });
    }

    // Generate new OTP
    const otpCode = generateOTP();

    // Delete old OTP and create new one
    await OTP.deleteMany({ email });
    await OTP.create({
      email,
      otp: otpCode
    });

    // Send OTP email
    await sendOTPEmail(email, otpCode, name);

    res.status(200).json({
      success: true,
      message: 'New OTP sent successfully to your email',
      expiresIn: '10 minutes'
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resend OTP',
      error: error.message
    });
  }
};

/**
 * Complete registration after OTP verification
 * @route POST /api/otp/complete-registration
 * @access Public
 */
export const completeRegistration = async (req, res) => {
  try {
    const { email, name, phone, password } = req.body;

    if (!email || !name || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email, name, and password are required'
      });
    }

    // Normalize email (lowercase)
    const normalizedEmail = email.toLowerCase().trim();

    // Check if OTP was verified
    const otpRecord = await OTP.findOne({ email: normalizedEmail, isVerified: true });
    
    // Debug logging
    console.log('🔍 Looking for OTP record:', { email: normalizedEmail, isVerified: true });
    console.log('📝 Found OTP record:', otpRecord);
    
    if (!otpRecord) {
      // Check if any OTP exists for this email
      const anyOTP = await OTP.findOne({ email: normalizedEmail });
      console.log('📧 Any OTP for this email:', anyOTP);
      
      return res.status(400).json({
        success: false,
        message: 'Email not verified. Please verify OTP first.',
        debug: {
          emailChecked: normalizedEmail,
          otpExists: !!anyOTP,
          isVerified: anyOTP?.isVerified || false
        }
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email: normalizedEmail,
      phone: phone || '',
      password // Will be hashed by User model pre-save hook
    });

    // Delete OTP record after successful registration
    await OTP.deleteOne({ email: normalizedEmail });

    // Send welcome email
    try {
      await sendWelcomeEmail(normalizedEmail, name);
    } catch (emailError) {
      console.error('Welcome email error:', emailError);
      // Don't fail registration if email fails
    }

    console.log('✅ User registered successfully:', normalizedEmail);

    res.status(201).json({
      success: true,
      message: 'Registration completed successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    console.error('Complete registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete registration',
      error: error.message
    });
  }
};

/**
 * Cleanup expired OTPs (can be called by a cron job)
 * @route DELETE /api/otp/cleanup
 * @access Admin only
 */
export const cleanupExpiredOTPs = async (req, res) => {
  try {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    
    const result = await OTP.deleteMany({
      createdAt: { $lt: tenMinutesAgo }
    });

    res.status(200).json({
      success: true,
      message: 'Expired OTPs cleaned up successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Cleanup OTPs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cleanup OTPs',
      error: error.message
    });
  }
};
