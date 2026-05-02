import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  // Stripe payment intent ID
  paymentIntentId: {
    type: String,
    required: true,
    unique: true
  },
  // Amount in smallest currency unit (paise for INR)
  amount: {
    type: Number,
    required: true
  },
  // Currency code (INR, USD, etc.)
  currency: {
    type: String,
    default: 'INR',
    uppercase: true
  },
  // Payment status
  status: {
    type: String,
    enum: ['pending', 'succeeded', 'failed', 'refunded'],
    default: 'pending'
  },
  // Payment method (card, upi, netbanking, etc.)
  paymentMethod: {
    type: String,
    default: 'card'
  },
  // Transaction details from Stripe
  transactionDetails: {
    type: Object,
    default: {}
  },
  // Receipt email
  receiptEmail: {
    type: String
  },
  // Payment date
  paidAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
paymentSchema.index({ user: 1, course: 1 });
// paymentIntentId already has unique: true, no need for separate index
paymentSchema.index({ status: 1 });

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
