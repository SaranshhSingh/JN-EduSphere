import Stripe from 'stripe';
import Settings from '../models/Settings.js';

let stripeInstance = null;

/**
 * Get or initialize Stripe instance with API key from Settings
 */
export const getStripeClient = async () => {
  try {
    // Get Stripe secret key from Settings
    const settings = await Settings.findById('app_settings');
    const secretKey = settings?.stripeSecretKey || process.env.STRIPE_SECRET_KEY;

    if (!secretKey) {
      throw new Error('Stripe secret key not configured');
    }

    // Initialize Stripe if not already done or if key changed
    if (!stripeInstance) {
      stripeInstance = new Stripe(secretKey, {
        apiVersion: '2024-10-28.acacia' // Latest API version
      });
    }

    return stripeInstance;
  } catch (error) {
    console.error('Stripe initialization error:', error);
    throw error;
  }
};

/**
 * Reset Stripe instance (useful when API key is updated)
 */
export const resetStripeClient = () => {
  stripeInstance = null;
};

export default getStripeClient;
