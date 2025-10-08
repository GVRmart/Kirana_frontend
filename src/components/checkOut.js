import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL;

const Checkout = () => {
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", phoneNumber: "", email: "", address: "",
    city: "", state: "", country: "", pincode: "", landmark: ""
  });
  const [cart, setCart] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("razorpay"); // New state for payment method
  const navigate = useNavigate();

  const isLoggedIn = () => !!localStorage.getItem("token");

  useEffect(() => {
    // Load Razorpay script only if payment method is razorpay
    if (paymentMethod === "razorpay") {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }

    if (isLoggedIn()) {
      fetchAddresses();
      fetchCart();
    } else {
      // Enable guest checkout by default
      const guestCart = JSON.parse(localStorage.getItem("cart")) || [];
      const guestTotal = guestCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      setCart(guestCart);
      setTotalPrice(guestTotal);

      const savedAddress = JSON.parse(localStorage.getItem("guestAddress"));
      if (savedAddress) {
        setAddresses([savedAddress]);
        setSelectedAddress(savedAddress);
        setFormData(savedAddress);
      }
    }

    return () => {
      // Cleanup script on unmount
      const scripts = document.querySelectorAll('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      scripts.forEach(script => script.remove());
    };
  }, [paymentMethod]);

  const fetchAddresses = async () => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");
    if (!token) return;

    try {
      setIsLoading(true);
      const res = await axios.post(
        `${API_URL}/api/address/my-addresses`,
        { userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAddresses(res.data);
    } catch {
      setError("Failed to fetch addresses. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCart = async () => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");
    if (!token) return;

    try {
      setIsLoading(true);
      const res = await axios.get(`${API_URL}/api/cart/getusercart/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCart(res.data.cart);
      setTotalPrice(res.data.totalPrice);
    } catch {
      setError("Failed to fetch cart details. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let updatedValue = value;

    if (["firstName", "lastName", "city", "state", "country"].includes(name)) {
      updatedValue = value.replace(/[^a-zA-Z\s]/g, "");
    }
    if (name === "phoneNumber") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }
    if (name === "pincode") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    setFormData({ ...formData, [name]: updatedValue });
  };

  const validateAddress = () => {
    const required = ["firstName", "lastName", "phoneNumber", "email", "address", "city", "state", "country", "pincode"];
    for (let field of required) {
      if (!formData[field]) {
        setError(`Please fill in the ${field} field.`);
        return false;
      }
    }
    if (!/^\d{10}$/.test(formData.phoneNumber)) {
      setError("Phone number must be 10 digits.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      setError("Invalid email format.");
      return false;
    }
    if (!/^\d{6}$/.test(formData.pincode)) {
      setError("Pincode must be 6 digits.");
      return false;
    }

    setError("");
    return true;
  };

  const handleAddOrEdit = async () => {
    if (!validateAddress()) return;
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");

    if (isLoggedIn()) {
      try {
        const url = editingId
          ? `${API_URL}/api/address/edit/${editingId}`
          : `${API_URL}/api/address/add`;
        const method = editingId ? "put" : "post";

        await axios({
          method,
          url,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          data: { ...formData, userId },
        });

        alert(editingId ? "Address updated." : "Address added.");
        fetchAddresses();
        setFormData({ firstName: "", lastName: "", phoneNumber: "", email: "", address: "", city: "", state: "", country: "", pincode: "", landmark: "" });
        setEditingId(null);
      } catch {
        setError("Failed to save address.");
      }
    } else {
      localStorage.setItem("guestAddress", JSON.stringify(formData));
      setAddresses([formData]);
      setSelectedAddress(formData);
      alert("Guest address saved.");
    }
  };

  const handleDelete = async (addressId) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    if (!window.confirm("Are you sure you want to delete this address?")) return;

    try {
      await axios.delete(`${API_URL}/api/address/delete/${addressId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Address deleted successfully.");
      fetchAddresses();
    } catch {
      setError("Failed to delete address.");
    }
  };

  const handleSelectAddress = (addr) => {
    setSelectedAddress(addr);
    setFormData({
      firstName: addr.firstName || "",
      lastName: addr.lastName || "",
      phoneNumber: addr.phoneNumber || "",
      email: addr.email || "",
      address: addr.address || "",
      city: addr.city || "",
      state: addr.state || "",
      country: addr.country || "",
      pincode: addr.pincode || "",
      landmark: addr.landmark || "",
    });
    setEditingId(addr.id);
  };

  const handleRazorpayPayment = async (orderData) => {
    return new Promise((resolve, reject) => {
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Online Shop",
        description: "Order Payment",
        order_id: orderData.orderId,
        prefill: {
          name: selectedAddress.firstName + " " + selectedAddress.lastName,
          email: selectedAddress.email,
          contact: selectedAddress.phoneNumber,
        },
        theme: {
          color: "#3399cc",
        },
        handler: async function (response) {
          try {
            // Verify payment on backend
            const verifyRes = await axios.post(`${API_URL}/api/orders/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes.data.success) {
              resolve({
                success: true,
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
              });
            } else {
              reject(new Error("Payment verification failed"));
            }
          } catch (error) {
            console.error("Payment verification error:", error);
            reject(error);
          }
        },
        modal: {
          ondismiss: function () {
            reject(new Error("Payment cancelled by user"));
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        reject(new Error(`Payment failed: ${response.error.description}`));
      });
      
      rzp.open();
    });
  };

  // New function to handle COD orders
  const handleCODOrder = async () => {
   const token = localStorage.getItem("token"); // ✅ Add this line
  const userId = sessionStorage.getItem("userid");

    const addressData = {
      fullName: `${selectedAddress.firstName} ${selectedAddress.lastName}`,
      phoneNumber: selectedAddress.phoneNumber,
      email: selectedAddress.email,
      addressLine: selectedAddress.address,
      city: selectedAddress.city,
      state: selectedAddress.state,
      pincode: selectedAddress.pincode,
      landmark: selectedAddress.landmark || "",
    };

    const orderData = {
      userId,
      address: addressData,
    };
   try {
    const response = await axios.post(
      `${API_URL}/api/orders/cod`,
      orderData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
      if (response.data.orderId) {
        // Navigate to success page with order details
        navigate(`/payment-success?orderId=${response.data.orderId}&paymentMethod=COD&status=${response.data.status}`);
      }
    } catch (error) {
      console.error("COD order error:", error);
      throw error;
    }
  };

  const handlePayment = async () => {
    if (!selectedAddress) return setError("Please select or add an address.");
    if (isProcessingPayment) return;

    setIsProcessingPayment(true);
    setError("");

    try {
      if (paymentMethod === "cod") {
        // Handle COD order
        if (!isLoggedIn()) {
          setError("Please login to place COD orders.");
          return;
        }
        await handleCODOrder();
      } else {
        // Handle Razorpay payment (existing logic)
        const addressData = {
          fullName: `${selectedAddress.firstName} ${selectedAddress.lastName}`,
          phoneNumber: selectedAddress.phoneNumber,
          email: selectedAddress.email,
          addressLine: selectedAddress.address,
          city: selectedAddress.city,
          state: selectedAddress.state,
          pincode: selectedAddress.pincode,
          landmark: selectedAddress.landmark || "",
        };

        if (isLoggedIn()) {
          const token = localStorage.getItem("token");
          const userId = sessionStorage.getItem("userid");

          // Create Razorpay order
          const { data } = await axios.post(
            `${API_URL}/api/orders/create?userId=${userId}`,
            addressData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          // Handle Razorpay payment
          const paymentResult = await handleRazorpayPayment(data);
          
          if (paymentResult.success) {
            // Navigate to success page with order details
            navigate(`/payment-success?orderId=${paymentResult.orderId}&paymentId=${paymentResult.paymentId}`);
          }
        } else {
          // Guest payment flow
          const guestOrderData = {
            address: addressData,
            cartItems: cart,
            total: totalPrice,
          };

          const { data } = await axios.post(
            `${API_URL}/api/guest-orders/create`,
            guestOrderData
          );

          // Handle guest Razorpay payment
          const paymentResult = await handleRazorpayPayment(data);
          
          if (paymentResult.success) {
            // Clear guest cart
            localStorage.removeItem("cart");
            // Navigate to success page with order details
            navigate(`/payment-success?orderId=${paymentResult.orderId}&paymentId=${paymentResult.paymentId}`);
          }
        }
      }
    } catch (error) {
      console.error("Payment error:", error);
      if (error.message === "Payment cancelled by user") {
        setError("Payment was cancelled. Please try again.");
      } else if (error.message.includes("Payment failed:")) {
        setError(error.message);
      } else {
        setError("There was an issue with the payment. Please try again.");
      }
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Function to clear form and reset editing state
  const handleClearForm = () => {
    setFormData({
      firstName: "", lastName: "", phoneNumber: "", email: "", address: "",
      city: "", state: "", country: "", pincode: "", landmark: ""
    });
    setEditingId(null);
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 p-6 max-w-7xl mx-auto">
      {/* Address list */}
      <div className="w-full md:w-1/2">
        <h2 className="text-xl font-bold mb-4">Your Addresses</h2>
        {error && <p className="text-orange-500 mb-4">{error}</p>}
        {isLoading ? (
          <p>Loading...</p>
        ) : (
          addresses.map((addr, i) => (
            <div key={i} className={`p-4 border rounded mb-3 ${selectedAddress?.email === addr.email ? "border-green-600 bg-green-50" : "border-gray-300"}`}>
              <p><strong>{addr.firstName} {addr.lastName}</strong> ({addr.phoneNumber})</p>
              <p>{addr.address}, {addr.city}, {addr.state}, {addr.country} - {addr.pincode}</p>
              <p>Email: {addr.email}</p>
              <p>Landmark: {addr.landmark}</p>
              <div className="mt-2 flex gap-2">
                <button 
                  onClick={() => handleSelectAddress(addr)} 
                  className="text-sm bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                >
                  Select & Edit
                </button>
                {isLoggedIn() && addr.id && (
                  <button 
                    onClick={() => handleDelete(addr.id)} 
                    className="text-sm bg-orange-500 text-white px-2 py-1 rounded hover:bg-orange-600"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Address form and payment */}
      <div className="w-full md:w-1/2">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{editingId ? "Edit Address" : "Add New Address"}</h2>
          {editingId && (
            <button 
              onClick={handleClearForm} 
              className="text-sm bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
            >
              Add New Instead
            </button>
          )}
        </div>
        <form className="grid grid-cols-1 gap-4">
          {Object.keys(formData).map((field) => (
            field === "address" ? (
              <textarea 
                key={field} 
                name={field} 
                value={formData[field]} 
                onChange={handleChange} 
                placeholder={field.charAt(0).toUpperCase() + field.slice(1)} 
                className={`border p-2 rounded ${error.toLowerCase().includes(field.toLowerCase()) ? "border-orange-500" : "border-gray-300"}`} 
                rows="3"
              />
            ) : (
              <input 
                key={field} 
                name={field} 
                value={formData[field]} 
                onChange={handleChange} 
                placeholder={field.charAt(0).toUpperCase() + field.slice(1)} 
                className={`border p-2 rounded ${error.toLowerCase().includes(field.toLowerCase()) ? "border-orange-500" : "border-gray-300"}`} 
                type={field === "email" ? "email" : "text"}
              />
            )
          ))}
          <button 
            type="button" 
            onClick={handleAddOrEdit} 
            className="bg-green-600 text-white p-2 rounded mt-2 hover:bg-green-700"
          >
            {editingId ? "Update Address" : "Add Address"}
          </button>
        </form>

        {/* Payment Method Selection */}
        <div className="mt-6 p-4 bg-gray-50 rounded">
          <h3 className="font-semibold mb-3">Select Payment Method</h3>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name="paymentMethod"
                value="razorpay"
                checked={paymentMethod === "razorpay"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="form-radio"
              />
              <span>Online Payment (Razorpay)</span>
            </label>
            {isLoggedIn() && (
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="form-radio"
                />
                <span>Cash on Delivery (COD)</span>
              </label>
            )}
          </div>
          {!isLoggedIn() && paymentMethod === "cod" && (
            <p className="text-sm text-gray-600 mt-2">
              Please login to use Cash on Delivery option.
            </p>
          )}
        </div>

        <button
          onClick={handlePayment}
          className={`mt-6 w-full p-3 rounded-lg ${
            paymentMethod === "cod" 
              ? "bg-orange-600 hover:bg-orange-700 text-white" 
              : "bg-indigo-600 hover:bg-indigo-700 text-white"
          } ${
            !selectedAddress || isProcessingPayment ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={!selectedAddress || isProcessingPayment}
        >
          {isProcessingPayment ? "Processing..." : 
           paymentMethod === "cod" ? `Place COD Order ₹${totalPrice}` : 
           `Pay with Razorpay ₹${totalPrice}`}
        </button>
        
        {cart.length > 0 && (
          <div className="mt-4 p-4 bg-gray-50 rounded">
            <h3 className="font-semibold mb-2">Order Summary</h3>
            {cart.map((item, index) => (
              <div key={index} className="flex justify-between text-sm mb-1">
                <span>{item.name || item.title} x {item.quantity}</span>
                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <hr className="my-2" />
            <div className="flex justify-between font-semibold">
              <span>Total:</span>
              <span>₹{totalPrice.toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;