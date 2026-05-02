import Razorpay from 'razorpay';
import Settings from '../models/Settings.js';

let razorpayInstance = null;

/**
 * Get Razorpay instance with current settings
 */
const getRazorpayClient = async () => {
  try {
    // Fetch current settings
    const settings = await Settings.findOne();
    
    if (!settings || !settings.razorpayEnabled) {
      throw new Error('Razorpay is not enabled in settings');
    }

    if (!settings.razorpayKeyId || !settings.razorpayKeySecret) {
      throw new Error('Razorpay credentials not configured');
    }

    // Create new instance with current credentials
    razorpayInstance = new Razorpay({
      key_id: settings.razorpayKeyId,
      key_secret: settings.razorpayKeySecret
    });

    return razorpayInstance;
  } catch (error) {
    console.error('Error initializing Razorpay:', error.message);
    throw error;
  }
};

export default getRazorpayClient;
