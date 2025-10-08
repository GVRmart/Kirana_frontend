// BuyNowPage.js
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

const BuyNowPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const product = location.state?.product;

  const [address, setAddress] = useState({
    fullName: "",
    phoneNumber: "",
    addressLine: "",
    city: "",
    pincode: "",
    state: "",
    landmark: "",
    email: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("online");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!product) return <p className="text-center mt-10">No product selected.</p>;

  const handleChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const handleCheckout = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      const userId = sessionStorage.getItem("userid");
      const token = localStorage.getItem("token");
      const isUserLoggedIn = !!(userId && token);

      // Validate required fields
      if (
        !address.fullName || !address.phoneNumber || !address.addressLine ||
        !address.city || !address.state || !address.pincode || !address.email
      ) {
        alert("Please fill in all required fields.");
        setIsProcessing(false);
        return;
      }

      const productId = product?._id || product?.id;
      const productPrice = parseFloat(product.price) || parseFloat(product.sellingPrice) || 0;

      if (!productId || productPrice <= 0) {
        alert("Invalid product info.");
        setIsProcessing(false);
        return;
      }

      // Create standardized address object for logged-in users
      const baseAddress = {
        fullName: address.fullName,
        phoneNumber: address.phoneNumber,
        email: address.email,
        addressLine: address.addressLine,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        landmark: address.landmark,
      };

      // Create guest address format (different structure) - FIXED
      const guestAddress = {
        firstName: address.fullName.split(' ')[0] || address.fullName,
        lastName: address.fullName.split(' ').slice(1).join(' ') || "GUEST", // Fallback to "GUEST" if no last name
        phoneNumber: address.phoneNumber,
        email: address.email,
        address: address.addressLine, // Note: 'address' not 'addressLine'
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        landmark: address.landmark || "", // Ensure it's not undefined
        country: "India" // Add default country
      };

      const headers = isUserLoggedIn
        ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
        : { "Content-Type": "application/json" };

      if (!isUserLoggedIn && !window.confirm("You are not logged in. Continue as guest?")) {
        setIsProcessing(false);
        navigate("/login");
        return;
      }

      if (!isUserLoggedIn && paymentMethod === "cod") {
        // GUEST + COD - Use guest address format
        const payload = {
          address: guestAddress, // Use guest format
          products: [{ 
            productId: productId, 
            quantity: 1, 
            price: productPrice 
          }],
          totalAmount: productPrice
          // Don't send status - let backend handle it
        };

        const res = await axios.post(`${API_URL}/api/guest-orders/cod`, payload, { headers });
        navigate(`/guest-success?orderId=${res.data.orderId}&cod=true`, { state: { order: res.data.order } });

      } else if (!isUserLoggedIn && paymentMethod === "online") {
        // GUEST + ONLINE - Use guest address format
        const payload = {
          address: guestAddress, // Use guest format
          products: [{ 
            productId: productId, 
            quantity: 1, 
            price: productPrice 
          }],
          totalAmount: productPrice
        };

        const res = await axios.post(`${API_URL}/api/guest-orders/buy-now`, payload, { headers });
        const { orderId, amount, currency, key } = res.data;

        const razorpay = new window.Razorpay({
          key,
          amount,
          currency,
          name: "Hardev",
          description: `Payment for ${product.title}`,
          order_id: orderId,
          handler: async (r) => {
            const verifyRes = await axios.post(`${API_URL}/api/guest-orders/verify`, {
              razorpayOrderId: r.razorpay_order_id,
              razorpayPaymentId: r.razorpay_payment_id,
              razorpaySignature: r.razorpay_signature,
            }, { headers });

            if (verifyRes.data.success) {
              navigate(`/guest-success?orderId=${r.razorpay_order_id}&paymentId=${r.razorpay_payment_id}&signature=${r.razorpay_signature}`);
            } else {
              alert("Payment verification failed");
            }
          },
          prefill: { name: address.fullName, contact: address.phoneNumber, email: address.email },
          theme: { color: "#3399cc" },
          modal: { ondismiss: () => setIsProcessing(false) }
        });

        razorpay.open();

      } else if (isUserLoggedIn && paymentMethod === "cod") {
        // USER + COD - Keep existing format for logged-in users
        const payload = {
          userId,
          address: baseAddress, // Use logged-in user format
          product: { productId, quantity: 1 }, // Single product object as expected by backend
        };

        const res = await axios.post(`${API_URL}/api/orders/cod`, payload, { headers });
        navigate(`/payment-success?orderId=${res.data.orderId}&paymentMethod=COD`);

      } else if (isUserLoggedIn && paymentMethod === "online") {
        // USER + ONLINE - Keep existing format for logged-in users
        const payload = {
          userId,
          address: baseAddress, // Use logged-in user format
          product: { productId, quantity: 1 }, // Single product object as expected by backend
        };

        const res = await axios.post(`${API_URL}/api/orders/buy-now`, payload, { headers });
        const { orderId, amount, currency, keyId } = res.data;

        const razorpay = new window.Razorpay({
          key: keyId, // Use keyId from response
          amount,
          currency,
          name: "Hardev",
          description: `Payment for ${product.title}`,
          order_id: orderId,
          handler: async (r) => {
            const verifyRes = await axios.post(`${API_URL}/api/orders/verify-payment`, {
              razorpay_order_id: r.razorpay_order_id,
             razorpay_payment_id: r.razorpay_payment_id,
             razorpay_signature: r.razorpay_signature,
              userId,
            }, { headers });

            if (verifyRes.data.success) {
              navigate(`/payment-success?orderId=${r.razorpay_order_id}&paymentId=${r.razorpay_payment_id}`);
            } else {
              alert("Payment verification failed");
            }
          },
          prefill: { name: address.fullName, contact: address.phoneNumber, email: address.email },
          theme: { color: "#3399cc" },
          modal: { ondismiss: () => setIsProcessing(false) }
        });

        razorpay.open();
      }
    } catch (err) {
      console.error("Checkout error:", err);
      console.error("Error response:", err.response?.data); // Enhanced error logging
      alert(err.response?.data?.message || err.response?.data?.error || err.message || "Checkout failed");
    } finally {
      if (paymentMethod === "cod") setIsProcessing(false);
    }
  };

  const displayPrice = parseFloat(product.price) || parseFloat(product.sellingPrice) || 0;

  return (
    <div className="max-w-xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4 text-center text-slate-700">Buy Now</h2>
      <div className="border p-4 rounded mb-6">
        <h3 className="text-xl font-semibold">{product.title}</h3>
        <img 
          src={product.image?.startsWith("http") ? product.image : `${API_URL}${product.image}`} 
          alt={product.title} 
          className="w-full h-40 object-cover my-3" 
        />
        <p className="text-lg font-medium text-slate-700">₹{displayPrice}</p>
      </div>

      <div className="space-y-3">
        {['fullName', 'phoneNumber', 'email', 'addressLine', 'landmark', 'city', 'state', 'pincode'].map((field, i) => (
          <input
            key={i}
            name={field}
            value={address[field] || ''}
            onChange={handleChange}
            placeholder={field === 'fullName' ? 'Full Name' : 
                       field === 'phoneNumber' ? 'Phone Number' :
                       field === 'addressLine' ? 'Address Line' :
                       field.charAt(0).toUpperCase() + field.slice(1)}
            className="w-full border px-3 py-2 rounded"
            required={field !== 'landmark'}
          />
        ))}
      </div>

      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Select Payment Method:</label>
        <div className="flex items-center space-x-4">
          {['online', 'cod'].map((type) => (
            <label key={type} className="flex items-center space-x-2">
              <input
                type="radio"
                value={type}
                checked={paymentMethod === type}
                onChange={() => setPaymentMethod(type)}
                disabled={isProcessing}
              />
              <span>{type === 'online' ? 'Online (Razorpay)' : 'Cash on Delivery'}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        onClick={handleCheckout}
        disabled={isProcessing}
        className={`mt-6 w-full font-semibold py-3 rounded transition-colors ${
          isProcessing ? 'bg-gray-400 cursor-not-allowed text-gray-600' : 'bg-orange-500 hover:bg-orange-600 text-white'
        }`}
      >
        {isProcessing ? 'Processing...' : 'Proceed to Checkout'}
      </button>
    </div>
  );
};

export default BuyNowPage;