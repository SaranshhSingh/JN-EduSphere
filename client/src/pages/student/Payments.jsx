import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard,
  Search,
  Download,
  X,
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Filter,
  Receipt,
  BookOpen,
  TrendingUp,
  ArrowUpRight,
  ShoppingCart,
  Lock,
  Zap,
  ArrowLeft
} from 'lucide-react';
import axios from 'axios';
import StripeCheckout from '../../components/student/StripeCheckout';
import { API_URL } from '../../utils/constants';

const Payments = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get('courseId');

  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState(null);
  
  // Course purchase states
  const [course, setCourse] = useState(null);
  const [loadingCourse, setLoadingCourse] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentGateway, setPaymentGateway] = useState('Stripe'); // Track active gateway
  
  const [stats, setStats] = useState({
    total: 0,
    succeeded: 0,
    pending: 0,
    failed: 0,
    totalAmount: 0
  });

  useEffect(() => {
    fetchPayments();
    fetchPaymentGateway();
    if (courseId) {
      fetchCourse();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  useEffect(() => {
    filterPayments();
    calculateStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payments, searchQuery, statusFilter]);

  const fetchCourse = async () => {
    try {
      setLoadingCourse(true);
      const response = await axios.get(`${API_URL}/api/courses/${courseId}`);
      setCourse(response.data);
    } catch (error) {
      console.error('Error fetching course:', error);
      alert('Failed to load course details');
    } finally {
      setLoadingCourse(false);
    }
  };

  const fetchPaymentGateway = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const settings = response.data;
      
      // Determine which gateway is enabled
      if (settings.razorpayEnabled && !settings.stripeEnabled) {
        setPaymentGateway('Razorpay');
      } else if (settings.stripeEnabled) {
        setPaymentGateway('Stripe');
      }
    } catch (error) {
      console.error('Error fetching payment gateway:', error);
      // Default to Stripe if settings fetch fails
      setPaymentGateway('Stripe');
    }
  };

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/payments/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const paymentsData = response.data.data || response.data || [];
      setPayments(paymentsData);
      setFilteredPayments(paymentsData);
    } catch (error) {
      console.error('Error fetching payments:', error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const filterPayments = () => {
    if (!payments || payments.length === 0) {
      setFilteredPayments([]);
      return;
    }

    let filtered = [...payments];

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.course?.title?.toLowerCase().includes(q) ||
          p.paymentIntentId?.toLowerCase().includes(q) ||
          p.transactionId?.toLowerCase().includes(q)
      );
    }

    setFilteredPayments(filtered);
  };

  const calculateStats = () => {
    const total = payments.length;
    const succeeded = payments.filter((p) => p.status === 'succeeded').length;
    const pending = payments.filter((p) => p.status === 'pending').length;
    const failed = payments.filter((p) => p.status === 'failed').length;
    const totalAmount = payments
      .filter((p) => p.status === 'succeeded')
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    setStats({ total, succeeded, pending, failed, totalAmount });
  };

  const formatAmount = (amount, currency = 'INR') => {
    // Amount is in smallest unit (paise for INR)
    const rupees = amount / 100;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(rupees);
  };

  const getStatusColor = (status) => {
    const colors = {
      succeeded: 'text-green-400 bg-green-500/10 border-green-500/30',
      pending: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
      failed: 'text-red-400 bg-red-500/10 border-red-500/30',
      refunded: 'text-gray-400 bg-gray-500/10 border-gray-500/30'
    };
    return colors[status] || 'text-gray-400 bg-gray-500/10 border-gray-500/30';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'succeeded':
        return <CheckCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'failed':
        return <XCircle className="w-4 h-4" />;
      case 'refunded':
        return <RefreshCw className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const downloadReceipt = async (payment) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/api/payments/${payment._id}/receipt`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receipt_${payment.paymentIntentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error downloading receipt:', error);
      alert('Failed to download receipt. Please try again.');
    }
  };

  const handlePurchase = async () => {
    if (!course) return;

    try {
      setProcessingPayment(true);
      const token = localStorage.getItem('token');

      // Create payment intent/order
      const response = await axios.post(
        `${API_URL}/api/payments/create-intent`,
        { courseId: course._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const paymentData = response.data;

      // Check which gateway is being used
      if (paymentData.gateway === 'razorpay') {
        // Handle Razorpay payment
        handleRazorpayPayment(paymentData);
      } else if (paymentData.gateway === 'stripe') {
        // Handle Stripe payment
        const { clientSecret: secret } = paymentData;
        setClientSecret(secret);
        setShowCheckout(true);
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert(error.response?.data?.message || 'Failed to initialize payment. Please try again.');
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleRazorpayPayment = (paymentData) => {
    const options = {
      key: paymentData.keyId,
      amount: paymentData.amount * 100, // Amount in paise
      currency: paymentData.currency,
      name: 'EduSphere',
      description: `Purchase: ${course.title}`,
      order_id: paymentData.orderId,
      handler: async function (response) {
        try {
          const token = localStorage.getItem('token');
          
          // Verify and confirm payment
          await axios.post(
            `${API_URL}/api/payments/confirm`,
            {
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          // Refresh payments list
          await fetchPayments();
          
          // Show success message
          alert(`🎉 Payment successful! You are now enrolled in "${course?.title || 'the course'}"`);
          
          // Redirect to enrolled course view after success
          setTimeout(() => {
            window.location.href = `/course/${course?._id}`;
          }, 1500);
        } catch (error) {
          console.error('Payment verification error:', error);
          alert('Payment verification failed. Please contact support.');
        }
      },
      prefill: {
        name: JSON.parse(localStorage.getItem('user') || '{}').name || '',
        email: JSON.parse(localStorage.getItem('user') || '{}').email || ''
      },
      theme: {
        color: '#0F62FE'
      }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.on('payment.failed', function (response) {
      console.error('Payment failed:', response.error);
      alert('Payment failed. Please try again.');
    });
    razorpay.open();
  };

  const handlePaymentSuccess = async (paymentIntent) => {
    console.log('Payment successful:', paymentIntent);
    
    try {
      const token = localStorage.getItem('token');
      
      // Confirm payment and enroll user
      await axios.post(
        `${API_URL}/api/payments/confirm`,
        { paymentIntentId: paymentIntent.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Refresh payments list
      await fetchPayments();
      
      // Close checkout
      setShowCheckout(false);
      setClientSecret(null);
      
      // Show success message
      alert(`🎉 Payment successful! You are now enrolled in "${course?.title || 'the course'}"`);
      
      // Redirect to enrolled course view after success
      setTimeout(() => {
        window.location.href = `/course/${course?._id}`;
      }, 1500);
    } catch (error) {
      console.error('Enrollment error:', error);
      alert('Payment successful but enrollment failed. Please contact support.');
    }
  };

  const handlePaymentError = (error) => {
    console.error('Payment failed:', error);
    setShowCheckout(false);
    setClientSecret(null);
  };

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      {/* Back Button (if purchasing a course) */}
      {courseId && (
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Course
        </button>
      )}

      {/* Course Purchase Section */}
      {courseId && course && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-2xl p-6 md:p-8"
        >
          <div className="flex items-start gap-2 mb-4">
            <ShoppingCart className="w-6 h-6 text-blue-400 shrink-0" />
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Complete Your Purchase</h2>
              <p className="text-gray-400">Enroll in the course and start learning today</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Course Info */}
            <div className="md:col-span-2 space-y-4">
              <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-700/50">
                <h3 className="text-xl font-semibold text-white mb-2">{course.title}</h3>
                {course.description && (
                  <p className="text-gray-400 text-sm mb-3 line-clamp-2">{course.description}</p>
                )}
                <div className="flex flex-wrap gap-4 text-sm">
                  {course.category && (
                    <span className="flex items-center gap-1.5 text-gray-400">
                      <BookOpen className="w-4 h-4" />
                      {course.category}
                    </span>
                  )}
                  {course.duration && (
                    <span className="flex items-center gap-1.5 text-gray-400">
                      <Clock className="w-4 h-4" />
                      {course.duration}
                    </span>
                  )}
                </div>
              </div>

              {/* Course Features */}
              <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-700/50">
                <h4 className="text-white font-semibold mb-3">What's Included:</h4>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-gray-400 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                    Lifetime access to course materials
                  </li>
                  <li className="flex items-center gap-2 text-gray-400 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                    Video lectures and downloadable resources
                  </li>
                  <li className="flex items-center gap-2 text-gray-400 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                    Quizzes and assignments
                  </li>
                  <li className="flex items-center gap-2 text-gray-400 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                    Certificate of completion
                  </li>
                </ul>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="bg-gray-900/80 rounded-xl p-6 border border-gray-700/50 h-fit space-y-6">
              {!showCheckout ? (
                <>
                  <h4 className="text-white font-semibold">Payment Summary</h4>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-gray-400">
                      <span>Course Price</span>
                      <span>₹{course.price}</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Tax (18% GST)</span>
                      <span>₹{Math.round(course.price * 0.18)}</span>
                    </div>
                    <div className="border-t border-gray-700 pt-3 flex justify-between text-white text-xl font-bold">
                      <span>Total</span>
                      <span>₹{Math.round(course.price * 1.18)}</span>
                    </div>
                  </div>

                  <button
                    onClick={handlePurchase}
                    disabled={processingPayment || loadingCourse}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processingPayment ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Initializing...
                      </>
                    ) : (
                      <>
                        <Lock className="w-5 h-5" />
                        Proceed to Payment
                      </>
                    )}
                  </button>

                  <p className="text-xs text-gray-500 text-center">
                    <Lock className="w-3 h-3 inline mr-1" />
                    Secure payment powered by {paymentGateway}
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-white font-semibold">Complete Payment</h4>
                    <button
                      onClick={() => {
                        setShowCheckout(false);
                        setClientSecret(null);
                      }}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {clientSecret && (
                    <StripeCheckout
                      clientSecret={clientSecret}
                      amount={Math.round(course.price * 1.18)}
                      courseName={course.title}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {courseId && loadingCourse && (
        <div className="mb-8 flex items-center justify-center py-12 bg-gray-900/50 border border-gray-700/50 rounded-2xl">
          <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      )}

      {/* Header */}
      {!courseId && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 md:mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Payment History 💳
          </h1>
          <p className="text-gray-400 text-sm md:text-base">
            Track your course purchases and transactions
          </p>
        </motion.div>
      )}

      {courseId && course && (
        <h2 className="text-2xl font-bold text-white mb-6">Your Transaction History</h2>
      )}

      {/* Stats Cards */}
      {!courseId && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 md:mb-8"
        >
        <StatsCard
          icon={<Receipt className="w-5 h-5" />}
          label="Total Transactions"
          value={stats.total}
          color="blue"
        />
        <StatsCard
          icon={<CheckCircle className="w-5 h-5" />}
          label="Successful"
          value={stats.succeeded}
          color="green"
        />
        <StatsCard
          icon={<Clock className="w-5 h-5" />}
          label="Pending"
          value={stats.pending}
          color="yellow"
        />
        <StatsCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="Total Spent"
          value={formatAmount(stats.totalAmount)}
          color="purple"
        />
        </motion.div>
      )}

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-6 space-y-4"
      >
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by course name or transaction ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin">
          <div className="flex items-center gap-2 shrink-0">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Status:</span>
          </div>
          {['all', 'succeeded', 'pending', 'failed', 'refunded'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-xl font-medium transition-all whitespace-nowrap shrink-0 capitalize ${
                statusFilter === status
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">
            Showing {filteredPayments.length} of {payments.length} transactions
          </span>
          {(statusFilter !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setStatusFilter('all');
                setSearchQuery('');
              }}
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      </motion.div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredPayments.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20"
        >
          <CreditCard className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No transactions found</h3>
          <p className="text-gray-500">
            {searchQuery || statusFilter !== 'all'
              ? 'Try adjusting your filters or search query'
              : 'Your payment history will appear here once you purchase courses'}
          </p>
        </motion.div>
      )}

      {/* Payment List */}
      {!loading && filteredPayments.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          {filteredPayments.map((payment, index) => (
            <PaymentCard
              key={payment._id}
              payment={payment}
              index={index}
              onViewDetails={setSelectedPayment}
              onDownloadReceipt={downloadReceipt}
              formatAmount={formatAmount}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
            />
          ))}
        </motion.div>
      )}

      {/* Payment Detail Modal */}
      <AnimatePresence>
        {selectedPayment && (
          <PaymentDetailModal
            payment={selectedPayment}
            onClose={() => setSelectedPayment(null)}
            onDownloadReceipt={downloadReceipt}
            formatAmount={formatAmount}
            getStatusColor={getStatusColor}
            getStatusIcon={getStatusIcon}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// Stats Card Component
const StatsCard = ({ icon, label, value, color }) => {
  const colors = {
    blue: 'from-blue-600/20 to-blue-600/5 border-blue-500/30 text-blue-400',
    green: 'from-green-600/20 to-green-600/5 border-green-500/30 text-green-400',
    yellow: 'from-yellow-600/20 to-yellow-600/5 border-yellow-500/30 text-yellow-400',
    purple: 'from-purple-600/20 to-purple-600/5 border-purple-500/30 text-purple-400'
  };

  return (
    <div
      className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-4 hover:scale-105 transition-transform`}
    >
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <span className="text-xs text-gray-400 uppercase tracking-wide">{label}</span>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  );
};

// Payment Card Component
const PaymentCard = ({
  payment,
  index,
  onViewDetails,
  onDownloadReceipt,
  formatAmount,
  getStatusColor,
  getStatusIcon
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group bg-gray-900/80 border border-gray-700/50 rounded-xl p-4 md:p-6 hover:border-blue-500/50 transition-all"
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        {/* Course Info */}
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="shrink-0 w-12 h-12 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-lg flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-blue-400" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-base md:text-lg font-semibold text-white mb-1 line-clamp-1 group-hover:text-blue-400 transition-colors">
              {payment.course?.title || 'Unknown Course'}
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-2">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(payment.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </span>
              <span className="flex items-center gap-1">
                <Receipt className="w-3 h-3" />
                {payment.paymentIntentId?.slice(0, 16)}...
              </span>
            </div>

            {/* Status Badge */}
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                  payment.status
                )} capitalize`}
              >
                {getStatusIcon(payment.status)}
                {payment.status}
              </span>
              {payment.paymentMethod && (
                <span className="text-xs text-gray-500 capitalize">via {payment.paymentMethod}</span>
              )}
            </div>
          </div>
        </div>

        {/* Amount and Actions */}
        <div className="flex items-center justify-between md:justify-end gap-4">
          <div className="text-right">
            <div className="flex items-center gap-1 text-xl md:text-2xl font-bold text-white">
              <DollarSign className="w-5 h-5" />
              {formatAmount(payment.amount, payment.currency)}
            </div>
            <span className="text-xs text-gray-500">{payment.currency || 'INR'}</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onViewDetails(payment)}
              className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              title="View Details"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
            {payment.status === 'succeeded' && (
              <button
                onClick={() => onDownloadReceipt(payment)}
                className="p-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
                title="Download Receipt"
              >
                <Download className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Payment Detail Modal Component
const PaymentDetailModal = ({
  payment,
  onClose,
  onDownloadReceipt,
  formatAmount,
  getStatusColor,
  getStatusIcon
}) => {
  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl z-50 m-4"
      >
        {/* Header */}
        <div className="sticky top-0 bg-gray-900 border-b border-gray-700 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Transaction Details</h2>
            <p className="text-sm text-gray-400">Payment ID: {payment.paymentIntentId}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status */}
          <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl">
            <span className="text-gray-400">Status</span>
            <span
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(
                payment.status
              )} capitalize`}
            >
              {getStatusIcon(payment.status)}
              {payment.status}
            </span>
          </div>

          {/* Course Details */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">Course Information</h3>
            <div className="p-4 bg-gray-800/50 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Course Name</span>
                <span className="text-white font-medium">{payment.course?.title}</span>
              </div>
              {payment.course?.category && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Category</span>
                  <span className="text-white">{payment.course.category}</span>
                </div>
              )}
            </div>
          </div>

          {/* Payment Details */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">Payment Information</h3>
            <div className="p-4 bg-gray-800/50 rounded-xl space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Amount Paid</span>
                <span className="text-xl font-bold text-white">
                  {formatAmount(payment.amount, payment.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Currency</span>
                <span className="text-white">{payment.currency || 'INR'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Payment Method</span>
                <span className="text-white capitalize">{payment.paymentMethod || 'Card'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Transaction Date</span>
                <span className="text-white">
                  {new Date(payment.createdAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              {payment.receiptEmail && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Receipt Email</span>
                  <span className="text-white">{payment.receiptEmail}</span>
                </div>
              )}
            </div>
          </div>

          {/* Transaction IDs */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">Transaction IDs</h3>
            <div className="p-4 bg-gray-800/50 rounded-xl space-y-2">
              <div className="flex justify-between items-start">
                <span className="text-gray-400">Payment Intent ID</span>
                <span className="text-white text-sm font-mono text-right break-all">
                  {payment.paymentIntentId}
                </span>
              </div>
              {payment.transactionId && (
                <div className="flex justify-between items-start">
                  <span className="text-gray-400">Transaction ID</span>
                  <span className="text-white text-sm font-mono text-right break-all">
                    {payment.transactionId}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            {payment.status === 'succeeded' && (
              <button
                onClick={() => onDownloadReceipt(payment)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
              >
                <Download className="w-5 h-5" />
                Download Receipt
              </button>
            )}
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default Payments;
