import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL;

const PaymentSuccess = () => {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [orderDetails, setOrderDetails] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyPaymentOrHandleCOD = async () => {
      try {
        setLoading(true);

        const query = new URLSearchParams(location.search);
        const paymentMethod = query.get("paymentMethod");
        const orderId = query.get("orderId");
        // const status = query.get("status");

        // ✅ CASE 1: Handle COD orders directly
        if (paymentMethod === "COD") {
          setMessage("✅ COD Order placed successfully!");
          setOrderDetails({ orderId, paymentId: "Cash on Delivery" });

          setTimeout(() => {
            navigate('/orders');
          }, 5000);
          return;
        }

        // ✅ CASE 2: Handle Razorpay payment verification
        const razorpayOrderId = query.get("razorpay_order_id") || query.get("orderId");
        const razorpayPaymentId = query.get("razorpay_payment_id") || query.get("paymentId");
        const razorpaySignature = query.get("razorpay_signature");

        const paymentData = location.state?.paymentData;

        const finalPaymentData = {
          razorpay_order_id: razorpayOrderId || paymentData?.razorpay_order_id,
          razorpay_payment_id: razorpayPaymentId || paymentData?.razorpay_payment_id,
          razorpay_signature: razorpaySignature || paymentData?.razorpay_signature
        };

        if ((razorpayOrderId && razorpayPaymentId) && !razorpaySignature && !paymentData) {
          setMessage("✅ Payment successful! Your order is now being processed.");
          setOrderDetails({
            orderId: razorpayOrderId,
            paymentId: razorpayPaymentId
          });

          setTimeout(() => {
            navigate('/orders');
          }, 5000);
          return;
        }

        if (!finalPaymentData.razorpay_order_id || 
            !finalPaymentData.razorpay_payment_id || 
            !finalPaymentData.razorpay_signature) {
          setError("❌ Missing payment verification details.");
          setLoading(false);
          return;
        }

        const { data } = await axios.post(
          `${API_URL}/api/orders/verify-payment`,
          finalPaymentData
        );

        if (data.success && data.status === "paid") {
          setMessage("✅ Payment successful! Your order is now being processed.");
          setOrderDetails({
            orderId: data.orderId,
            paymentId: data.paymentId
          });

          setTimeout(() => {
            navigate('/orders');
          }, 5000);
        } else {
          setError("❌ Payment verification failed or payment not completed.");
          setTimeout(() => {
            navigate("/");
          }, 3000);
        }

      } catch (err) {
        console.error("Error verifying payment:", err);

        if (err.response?.status === 400) {
          setError("❌ Payment verification failed. Invalid payment details.");
        } else if (err.response?.status === 404) {
          setError("❌ Order not found.");
        } else {
          setError("⚠ Could not verify payment. Please contact support if amount was deducted.");
        }

        setTimeout(() => {
          navigate("/");
        }, 5000);
      } finally {
        setLoading(false);
      }
    };

    verifyPaymentOrHandleCOD();
  }, [location, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-blue-50 to-blue-100 px-4">
        <div className="bg-white shadow-md rounded-xl p-8 max-w-md w-full text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Verifying your payment...</p>
          <p className="text-sm text-gray-500 mt-2">Please wait while we confirm your transaction</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-green-50 to-green-100 px-4">
      <div className="bg-white shadow-lg rounded-xl p-8 max-w-md w-full text-center">
        {message && (
          <div className="mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <p className="text-green-600 text-lg font-semibold mb-2">{message}</p>
            {orderDetails && (
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Order ID:</strong> {orderDetails.orderId}</p>
                <p><strong>Payment ID:</strong> {orderDetails.paymentId}</p>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mb-6">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </div>
            <p className="text-orange-600 text-lg font-semibold">{error}</p>
          </div>
        )}

        <div className="mt-6 text-sm text-gray-500">
          {message ? (
            <p>Redirecting to your orders in a few seconds...</p>
          ) : (
            <p>Redirecting to home page...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
