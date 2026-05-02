import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  otp: {
    type: String,
    required: true
  },
  // OTP type: registration, password-reset, etc.
  type: {
    type: String,
    enum: ['registration', 'password-reset', 'email-verification'],
    default: 'registration'
  },
  // Temporary user data for registration
  userData: {
    type: Object,
    default: null
  },
  // OTP expiry time (default: 10 minutes)
  expiresAt: {
    type: Date,
    required: true,
    default: () => new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  },
  // Is OTP verified?
  isVerified: {
    type: Boolean,
    default: false
  },
  // Attempt count
  attempts: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries and auto-deletion of expired OTPs
otpSchema.index({ email: 1, type: 1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired OTPs

const OTP = mongoose.model('OTP', otpSchema);
export default OTP;
