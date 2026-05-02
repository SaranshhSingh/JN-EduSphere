import Payment from '../models/Payment.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import Settings from '../models/Settings.js';
import getStripeClient from '../config/stripe.js';
import getRazorpayClient from '../config/razorpay.js';

/**
 * Create payment intent for course purchase
 * @route POST /api/payments/create-intent
 * @access Student only
 */
export const createPaymentIntent = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.id;

    // Get payment settings
    const settings = await Settings.findOne();
    const useRazorpay = settings?.razorpayEnabled && !settings?.stripeEnabled;
    const useStripe = settings?.stripeEnabled;

    if (!useRazorpay && !useStripe) {
      return res.status(400).json({
        success: false,
        message: 'No payment gateway is enabled. Please contact administrator.'
      });
    }

    // Validate course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if course is free
    if (course.isFree) {
      return res.status(400).json({
        success: false,
        message: 'This course is free, no payment required'
      });
    }

    // Check if user already purchased
    const user = await User.findById(userId);
    if (user.enrolledCourses.includes(courseId)) {
      return res.status(400).json({
        success: false,
        message: 'You are already enrolled in this course'
      });
    }

    // Check for existing pending payment and cancel it if expired
    const existingPayment = await Payment.findOne({
      user: userId,
      course: courseId,
      status: 'pending'
    });

    if (existingPayment) {
      // Cancel the old payment intent and create a new one
      try {
        if (useStripe) {
          const stripe = await getStripeClient();
          await stripe.paymentIntents.cancel(existingPayment.paymentIntentId);
        }
        await Payment.findByIdAndDelete(existingPayment._id);
      } catch (err) {
        console.log('Could not cancel old payment intent:', err.message);
        // Continue to create new payment intent anyway
      }
    }

    // Create payment based on enabled gateway
    const amount = Math.round(course.price * 100); // Convert rupees to paise
    let payment;

    if (useRazorpay) {
      // Use Razorpay
      try {
        const razorpay = await getRazorpayClient();
        
        const razorpayOrder = await razorpay.orders.create({
          amount: amount,
          currency: 'INR',
          receipt: `order_${Date.now()}`,
          notes: {
            userId: userId.toString(),
            courseId: courseId.toString(),
            courseTitle: course.title
          }
        });

        // Create payment record
        payment = await Payment.create({
          user: userId,
          course: courseId,
          paymentIntentId: razorpayOrder.id,
          amount: course.price,
          currency: 'INR',
          status: 'pending',
          transactionDetails: {
            orderId: razorpayOrder.id,
            paymentMethod: 'razorpay'
          }
        });

        res.status(200).json({
          success: true,
          message: 'Razorpay order created successfully',
          gateway: 'razorpay',
          orderId: razorpayOrder.id,
          amount: course.price,
          currency: 'INR',
          keyId: settings.razorpayKeyId,
          paymentId: payment._id
        });
      } catch (razorpayError) {
        console.error('Razorpay error:', razorpayError);
        return res.status(500).json({
          success: false,
          message: 'Failed to create Razorpay order. Please check Razorpay credentials in settings.',
          error: razorpayError.message
        });
      }

    } else if (useStripe) {
      // Use Stripe
      const stripe = await getStripeClient();

      const paymentIntent = await stripe.paymentIntents.create({
        amount: amount,
        currency: 'inr',
        metadata: {
          userId: userId.toString(),
          courseId: courseId.toString(),
          courseTitle: course.title
        },
        automatic_payment_methods: {
          enabled: true
        }
      });

      // Create payment record
      payment = await Payment.create({
        user: userId,
        course: courseId,
        paymentIntentId: paymentIntent.id,
        amount: course.price,
        currency: 'INR',
        status: 'pending',
        transactionDetails: {
          clientSecret: paymentIntent.client_secret,
          paymentMethod: 'card'
        }
      });

      res.status(200).json({
        success: true,
        message: 'Payment intent created successfully',
        gateway: 'stripe',
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: course.price,
        currency: 'INR',
        paymentId: payment._id
      });
    }
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent',
      error: error.message
    });
  }
};

/**
 * Confirm payment and enroll user (for test mode without webhooks)
 * @route POST /api/payments/confirm
 * @access Student only
 */
export const confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;
    const userId = req.user.id;

    // Find the payment record by either Stripe payment intent or Razorpay order
    const payment = await Payment.findOne({ 
      paymentIntentId: paymentIntentId || razorpayOrderId 
    });
    
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Verify it belongs to this user
    if (payment.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Verify payment based on gateway
    const isRazorpay = razorpayPaymentId && razorpayOrderId && razorpaySignature;

    if (isRazorpay) {
      // Verify Razorpay signature
      const crypto = await import('crypto');
      const settings = await Settings.findOne();
      
      if (!settings || !settings.razorpayKeySecret) {
        return res.status(500).json({
          success: false,
          message: 'Razorpay configuration not found'
        });
      }
      
      const generatedSignature = crypto
        .createHmac('sha256', settings.razorpayKeySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (generatedSignature !== razorpaySignature) {
        return res.status(400).json({
          success: false,
          message: 'Payment verification failed'
        });
      }

      // Update payment status
      payment.status = 'succeeded';
      payment.paidAt = new Date();
      payment.transactionDetails = {
        ...payment.transactionDetails,
        paymentId: razorpayPaymentId,
        orderId: razorpayOrderId,
        signature: razorpaySignature
      };
      await payment.save();

    } else {
      // Verify payment with Stripe
      const stripe = await getStripeClient();
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

      if (paymentIntent.status !== 'succeeded') {
        return res.status(400).json({
          success: false,
          message: 'Payment not completed'
        });
      }

      // Update payment status
      payment.status = 'succeeded';
      payment.paidAt = new Date();
      payment.transactionDetails = {
        ...payment.transactionDetails,
        paymentMethodId: paymentIntent.payment_method,
        receiptUrl: paymentIntent.charges?.data[0]?.receipt_url
      };
      await payment.save();
    }

    // Enroll user in course
    const user = await User.findById(userId);
    if (user && !user.enrolledCourses.includes(payment.course)) {
      user.enrolledCourses.push(payment.course);
      await user.save();
    }

    // Update course enrollment count
    await Course.findByIdAndUpdate(payment.course, {
      $inc: { enrolledStudents: 1 }
    });

    console.log(`✅ Payment confirmed and user enrolled: ${userId}`);

    res.status(200).json({
      success: true,
      message: 'Payment confirmed and enrolled successfully',
      courseId: payment.course
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment',
      error: error.message
    });
  }
};

/**
 * Stripe webhook handler
 * @route POST /api/payments/webhook
 * @access Public (Stripe only)
 */
export const handleWebhook = async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    const settings = await Settings.findById('app_settings');
    const webhookSecret = settings?.stripeWebhookSecret || process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error('Webhook secret not configured');
      return res.status(500).json({ error: 'Webhook secret not configured' });
    }

    const stripe = await getStripeClient();
    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;

      case 'charge.refunded':
        await handleRefund(event.data.object);
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Handle successful payment
 */
const handlePaymentSuccess = async (paymentIntent) => {
  try {
    const payment = await Payment.findOne({ paymentIntentId: paymentIntent.id });
    
    if (!payment) {
      console.error('Payment record not found for:', paymentIntent.id);
      return;
    }

    // Update payment status
    payment.status = 'succeeded';
    payment.paidAt = new Date();
    payment.transactionDetails = {
      ...payment.transactionDetails,
      paymentMethodId: paymentIntent.payment_method,
      receiptUrl: paymentIntent.charges?.data[0]?.receipt_url
    };
    await payment.save();

    // Enroll user in course
    const user = await User.findById(payment.user);
    if (user && !user.enrolledCourses.includes(payment.course)) {
      user.enrolledCourses.push(payment.course);
      await user.save();
    }

    // Update course enrollment count
    await Course.findByIdAndUpdate(payment.course, {
      $inc: { enrolledStudents: 1 }
    });

    console.log(`✅ Payment succeeded and user enrolled: ${payment.user}`);
  } catch (error) {
    console.error('Handle payment success error:', error);
  }
};

/**
 * Handle failed payment
 */
const handlePaymentFailure = async (paymentIntent) => {
  try {
    const payment = await Payment.findOne({ paymentIntentId: paymentIntent.id });
    
    if (!payment) {
      console.error('Payment record not found for:', paymentIntent.id);
      return;
    }

    payment.status = 'failed';
    payment.transactionDetails = {
      ...payment.transactionDetails,
      failureReason: paymentIntent.last_payment_error?.message || 'Payment failed'
    };
    await payment.save();

    console.log(`❌ Payment failed: ${payment.user}`);
  } catch (error) {
    console.error('Handle payment failure error:', error);
  }
};

/**
 * Handle refund
 */
const handleRefund = async (charge) => {
  try {
    const payment = await Payment.findOne({ paymentIntentId: charge.payment_intent });
    
    if (!payment) {
      console.error('Payment record not found for charge:', charge.id);
      return;
    }

    payment.status = 'refunded';
    payment.transactionDetails = {
      ...payment.transactionDetails,
      refundId: charge.refunds?.data[0]?.id,
      refundedAt: new Date()
    };
    await payment.save();

    // Remove user from enrolled courses
    await User.findByIdAndUpdate(payment.user, {
      $pull: { enrolledCourses: payment.course }
    });

    // Decrement course enrollment
    await Course.findByIdAndUpdate(payment.course, {
      $inc: { enrolledStudents: -1 }
    });

    console.log(`💰 Payment refunded: ${payment.user}`);
  } catch (error) {
    console.error('Handle refund error:', error);
  }
};

/**
 * Get payment history for user
 * @route GET /api/payments/history
 * @access Student only
 */
export const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, limit = 10, page = 1 } = req.query;

    let filter = { user: userId };
    if (status) {
      filter.status = status;
    }

    const payments = await Payment.find(filter)
      .populate('course', 'title thumbnail instructor price')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .select('-transactionDetails.clientSecret');

    const total = await Payment.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: payments
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment history',
      error: error.message
    });
  }
};

/**
 * Get single payment details
 * @route GET /api/payments/:id
 * @access Student only
 */
export const getPaymentDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const payment = await Payment.findOne({
      _id: id,
      user: userId
    })
      .populate('course', 'title thumbnail instructor price')
      .select('-transactionDetails.clientSecret');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    console.error('Get payment details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment details',
      error: error.message
    });
  }
};

/**
 * Get all payments (Admin only)
 * @route GET /api/payments/admin/all
 * @access Admin only
 */
export const getAllPayments = async (req, res) => {
  try {
    const { status, startDate, endDate, limit = 20, page = 1 } = req.query;

    let filter = {};
    if (status) {
      filter.status = status;
    }
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const payments = await Payment.find(filter)
      .populate({ path: 'user', select: 'name email', strictPopulate: false })
      .populate({ path: 'course', select: 'title price', strictPopulate: false })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    // Filter out payments with invalid references
    const validPayments = payments.filter(p => p.user && p.course);

    const total = await Payment.countDocuments(filter);

    // Calculate revenue stats
    const stats = await Payment.aggregate([
      { $match: { status: 'succeeded' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' },
          totalTransactions: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      count: validPayments.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      stats: stats[0] || { totalRevenue: 0, totalTransactions: 0 },
      data: validPayments
    });
  } catch (error) {
    console.error('Get all payments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments',
      error: error.message
    });
  }
};

/**
 * Issue refund (Admin only)
 * @route POST /api/payments/:id/refund
 * @access Admin only
 */
export const issueRefund = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Can only refund succeeded payments'
      });
    }

    const stripe = await getStripeClient();

    // Create refund in Stripe
    const refund = await stripe.refunds.create({
      payment_intent: payment.paymentIntentId,
      reason: reason || 'requested_by_customer'
    });

    // Update payment status
    payment.status = 'refunded';
    payment.transactionDetails = {
      ...payment.transactionDetails,
      refundId: refund.id,
      refundReason: reason,
      refundedAt: new Date()
    };
    await payment.save();

    // Remove from enrolled courses
    await User.findByIdAndUpdate(payment.user, {
      $pull: { enrolledCourses: payment.course }
    });

    // Decrement enrollment
    await Course.findByIdAndUpdate(payment.course, {
      $inc: { enrolledStudents: -1 }
    });

    res.status(200).json({
      success: true,
      message: 'Refund issued successfully',
      refundId: refund.id
    });
  } catch (error) {
    console.error('Issue refund error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to issue refund',
      error: error.message
    });
  }
};
