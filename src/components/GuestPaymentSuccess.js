import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

const GuestPaymentSuccess = () => {
  const [status, setStatus] = useState("loading"); // loading, success, error
  const [message, setMessage] = useState("");
  const [orderDetails, setOrderDetails] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyOrder = async () => {
      const query = new URLSearchParams(location.search);
      const isCOD = query.get("cod") === "true";
      const orderId = query.get("orderId");

      if (!orderId) {
        setStatus("error");
        setMessage("❌ Missing order information. Please contact support.");
        return;
      }

      if (isCOD) {
        // For COD orders, skip payment verification
        setStatus("success");
        setMessage("✅ Your Cash on Delivery order has been placed successfully!");
        setOrderDetails({
          orderId,
          paymentId: "N/A (COD)",
          order: {
            totalAmount: query.get("amount") || "N/A",
          },
        });
        localStorage.removeItem("guest_cart");
        localStorage.removeItem("guestAddress");

        setTimeout(() => {
          navigate("/");
        }, 5000);
        return;
      }

      // For Razorpay orders
      const paymentId = query.get("paymentId");
      const signature = query.get("signature");

      if (!paymentId || !signature) {
        setStatus("error");
        setMessage("❌ Missing payment information. Please contact support.");
        return;
      }

      try {
        const verifyResponse = await axios.post(`${API_URL}/api/guest-orders/verify`, {
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: signature,
        });

        if (verifyResponse.data.success) {
          localStorage.removeItem("guest_cart");
          localStorage.removeItem("guestAddress");

          setStatus("success");
          setMessage("✅ Payment verified successfully! Your order has been confirmed.");
          setOrderDetails({
            orderId,
            paymentId,
            order: verifyResponse.data.order,
          });

          setTimeout(() => {
            navigate("/");
          }, 5000);
        } else {
          setStatus("error");
          setMessage("❌ Payment verification failed. Please contact support.");
        }
      } catch (err) {
        console.error("Verification error:", err);
        setStatus("error");
        setMessage("⚠️ There was an issue verifying your payment. Please contact support.");
      }
    };

    verifyOrder();
  }, [location, navigate]);

  const handleReturnHome = () => {
    navigate("/");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-green-50 to-green-100 px-4">
      <div className="bg-white shadow-lg rounded-xl p-8 max-w-md w-full text-center">
        {status === "loading" && (
          <div>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Verifying your order...</p>
          </div>
        )}

        {status === "success" && (
          <div>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Successful!</h2>
            <p className="text-green-600 text-lg font-semibold mb-4">{message}</p>

            {orderDetails && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4 text-left">
                <h3 className="font-semibold text-gray-700 mb-2">Order Details:</h3>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Order ID:</span> {orderDetails.orderId}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Payment ID:</span> {orderDetails.paymentId}
                </p>
                {/* {orderDetails.order && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Total Amount:</span> ₹{orderDetails.order.totalAmount}
                  </p>
                )} */}
              </div>
            )}

            <p className="text-gray-600 text-sm mb-4">
              You will receive an order confirmation email shortly. Redirecting to home page in 5 seconds...
            </p>
          </div>
        )}

        {status === "error" && (
          <div>
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Issue</h2>
            <p className="text-orange-600 text-lg font-semibold mb-4">{message}</p>
            <p className="text-gray-600 text-sm mb-4">
              If you have been charged, please contact our support team with your payment details.
            </p>
          </div>
        )}

        <button
          onClick={handleReturnHome}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
        >
          Return to Home
        </button>
      </div>
    </div>
  );
};

export default GuestPaymentSuccess;
