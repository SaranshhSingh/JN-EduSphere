import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import {
  sendOTP,
  verifyOTP,
  resendOTP,
  completeRegistration,
  cleanupExpiredOTPs
} from '../controllers/otpController.js';

const router = express.Router();

/**
 * @route   POST /api/otp/send
 * @desc    Send OTP to email for verification
 * @access  Public
 */
router.post('/send', sendOTP);

/**
 * @route   POST /api/otp/verify
 * @desc    Verify OTP entered by user
 * @access  Public
 */
router.post('/verify', verifyOTP);

/**
 * @route   POST /api/otp/resend
 * @desc    Resend OTP to email
 * @access  Public
 */
router.post('/resend', resendOTP);

/**
 * @route   POST /api/otp/complete-registration
 * @desc    Complete registration after OTP verification
 * @access  Public
 */
router.post('/complete-registration', completeRegistration);

/**
 * @route   DELETE /api/otp/cleanup
 * @desc    Cleanup expired OTPs (admin only)
 * @access  Admin only
 */
router.delete('/cleanup', authMiddleware, adminMiddleware, cleanupExpiredOTPs);

export default router;
