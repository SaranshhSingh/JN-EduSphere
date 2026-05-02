import express from 'express';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';
import {
  createPaymentIntent,
  confirmPayment,
  getPaymentHistory,
  getPaymentDetails,
  getAllPayments,
  issueRefund
} from '../controllers/paymentController.js';

const router = express.Router();

/**
 * @route   POST /api/payments/create-intent
 * @desc    Create payment intent for course purchase
 * @access  Student only
 * 
 * NOTE: Webhook route is handled directly in server.js before express.json()
 */
router.post('/create-intent', authMiddleware, createPaymentIntent);

/**
 * @route   POST /api/payments/confirm
 * @desc    Confirm payment and enroll user (for test mode)
 * @access  Student only
 */
router.post('/confirm', authMiddleware, confirmPayment);

/**
 * @route   GET /api/payments/history
 * @desc    Get payment history for logged-in user
 * @access  Student only
 */
router.get('/history', authMiddleware, getPaymentHistory);

/**
 * @route   GET /api/payments/:id
 * @desc    Get single payment details
 * @access  Student only
 */
router.get('/:id', authMiddleware, getPaymentDetails);

/**
 * @route   GET /api/payments/admin/all
 * @desc    Get all payments with stats (admin)
 * @access  Admin only
 */
router.get('/admin/all', authMiddleware, adminMiddleware, getAllPayments);

/**
 * @route   POST /api/payments/:id/refund
 * @desc    Issue refund for a payment
 * @access  Admin only
 */
router.post('/:id/refund', authMiddleware, adminMiddleware, issueRefund);

export default router;
