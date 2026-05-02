import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  // Singleton pattern - only one settings document
  _id: {
    type: String,
    default: 'app_settings'
  },
  // General Settings
  siteName: {
    type: String,
    default: 'EduSphere'
  },
  siteDescription: {
    type: String,
    default: 'Online Learning Platform'
  },
  contactEmail: {
    type: String,
    default: 'contact@edusphere.com'
  },
  supportEmail: {
    type: String,
    default: 'support@edusphere.com'
  },
  phoneNumber: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    default: ''
  },
  // Access Control
  allowRegistration: {
    type: Boolean,
    default: true
  },
  emailVerificationRequired: {
    type: Boolean,
    default: false
  },
  maintenanceMode: {
    type: Boolean,
    default: false
  },
  // Payment Configuration - Razorpay
  razorpayEnabled: {
    type: Boolean,
    default: false
  },
  razorpayKeyId: {
    type: String,
    default: ''
  },
  razorpayKeySecret: {
    type: String,
    default: ''
  },
  // Payment Configuration - Stripe
  stripeEnabled: {
    type: Boolean,
    default: false
  },
  stripePublishableKey: {
    type: String,
    default: process.env.STRIPE_PUBLISHABLE_KEY || ''
  },
  stripeSecretKey: {
    type: String,
    default: process.env.STRIPE_SECRET_KEY || ''
  },
  stripeWebhookSecret: {
    type: String,
    default: process.env.STRIPE_WEBHOOK_SECRET || ''
  },
  // SMTP Email Configuration
  smtpHost: {
    type: String,
    default: ''
  },
  smtpPort: {
    type: String,
    default: '587'
  },
  smtpUser: {
    type: String,
    default: ''
  },
  smtpPassword: {
    type: String,
    default: ''
  },
  smtpFromEmail: {
    type: String,
    default: ''
  },
  smtpFromName: {
    type: String,
    default: 'EduSphere'
  },
  // Firebase Configuration
  firebaseEnabled: {
    type: Boolean,
    default: false
  },
  // YouTube API Configuration
  youtubeApiKey: {
    type: String,
    default: process.env.YOUTUBE_API_KEY || ''
  },
  youtubeChannelId: {
    type: String,
    default: process.env.YOUTUBE_CHANNEL_ID || ''
  },
  youtubeClientId: {
    type: String,
    default: process.env.YOUTUBE_CLIENT_ID || ''
  },
  youtubeClientSecret: {
    type: String,
    default: process.env.YOUTUBE_CLIENT_SECRET || ''
  },
  // Legacy Email Configuration (for backward compatibility)
  emailService: {
    type: String,
    default: 'gmail'
  },
  emailUser: {
    type: String,
    default: process.env.Gmail || ''
  },
  emailPassword: {
    type: String,
    default: process.env.Password || ''
  },
  // Platform Settings (legacy)
  platformName: {
    type: String,
    default: 'EduSphere'
  },
  platformLogo: {
    type: String,
    default: ''
  },
  platformEmail: {
    type: String,
    default: 'support@edusphere.com'
  },
  platformPhone: {
    type: String,
    default: ''
  },
  // Feature Toggles
  enablePayments: {
    type: Boolean,
    default: true
  },
  enableLiveClasses: {
    type: Boolean,
    default: true
  },
  enableTests: {
    type: Boolean,
    default: true
  },
  // Auto-fetch YouTube Live classes
  autoFetchLiveClasses: {
    type: Boolean,
    default: false
  },
  // Last sync time for YouTube
  lastYoutubeSync: {
    type: Date,
    default: null
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
settingsSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
