import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Lock, CreditCard } from 'lucide-react';

// Load Stripe (you'll need to add your publishable key)
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51QUzMy2MxdwHKp8m0KhHFhLLp3EMtBPWvJxGrWt0oXl42N4R3R5SZhyM8a6OtRm8vDfUZe1aQV4eDmzJwfPQCHvE00QmnTzVv6');

const CheckoutForm = ({ clientSecret, onSuccess, onError, amount, courseName }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [elementsReady, setElementsReady] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      setErrorMessage('Payment system is still loading. Please wait a moment.');
      return;
    }

    if (!elementsReady) {
      setErrorMessage('Payment form is not ready yet. Please wait.');
      return;
    }

    setProcessing(true);
    setErrorMessage('');

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
        confirmParams: {
          return_url: `${window.location.origin}/payments?success=true`,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        if (onError) onError(error);
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Payment successful!
        if (onSuccess) onSuccess(paymentIntent);
        
        // Show success message
        alert(`Payment successful! You are now enrolled in "${courseName}"`);
        
        // Redirect to My Learning or Course Detail
        navigate('/dashboard?tab=learning');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setErrorMessage('An unexpected error occurred. Please try again.');
      if (onError) onError(err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Payment Element */}
      <div className="bg-gray-900/50 border border-gray-700/50 rounded-xl p-4">
        <PaymentElement 
          onReady={() => setElementsReady(true)}
          options={{
            layout: 'tabs',
            fields: {
              billingDetails: {
                email: 'auto',
              }
            }
          }}
        />
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <p className="text-red-400 text-sm">{errorMessage}</p>
        </div>
      )}

      {/* Amount Display */}
      <div className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 border border-blue-500/30 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <span className="text-gray-400">Total Amount</span>
          <span className="text-2xl font-bold text-white">₹{amount}</span>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!stripe || !elementsReady || processing}
        className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {processing ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Processing Payment...
          </>
        ) : (
          <>
            <Lock className="w-5 h-5" />
            Pay ₹{amount}
          </>
        )}
      </button>

      <p className="text-xs text-gray-500 text-center">
        <Lock className="w-3 h-3 inline mr-1" />
        Your payment information is secure and encrypted
      </p>
    </form>
  );
};

// Main Stripe Checkout Wrapper
const StripeCheckout = ({ clientSecret, onSuccess, onError, amount, courseName }) => {
  const appearance = {
    theme: 'night',
    variables: {
      colorPrimary: '#3b82f6',
      colorBackground: '#1f2937',
      colorText: '#ffffff',
      colorDanger: '#ef4444',
      fontFamily: 'system-ui, sans-serif',
      spacingUnit: '4px',
      borderRadius: '12px',
    },
    rules: {
      '.Label': {
        color: '#9ca3af',
        fontSize: '14px',
        fontWeight: '500',
      },
      '.Input': {
        backgroundColor: '#111827',
        border: '1px solid #374151',
        color: '#ffffff',
        padding: '12px',
      },
      '.Input:focus': {
        borderColor: '#3b82f6',
        boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.2)',
      },
      '.Tab': {
        backgroundColor: '#1f2937',
        border: '1px solid #374151',
        color: '#9ca3af',
      },
      '.Tab--selected': {
        backgroundColor: '#3b82f6',
        color: '#ffffff',
        borderColor: '#3b82f6',
      },
      '.Error': {
        color: '#ef4444',
      }
    }
  };

  const options = {
    clientSecret,
    appearance,
  };

  if (!clientSecret) {
    return (
      <div className="text-center py-8">
        <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Initializing payment...</p>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise} options={options}>
      <CheckoutForm 
        clientSecret={clientSecret}
        onSuccess={onSuccess}
        onError={onError}
        amount={amount}
        courseName={courseName}
      />
    </Elements>
  );
};

export default StripeCheckout;
