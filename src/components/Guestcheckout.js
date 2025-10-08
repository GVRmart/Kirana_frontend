import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

const GuestCheckout = () => {
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", phoneNumber: "", email: "", address: "",
    city: "", state: "", country: "", pincode: "", landmark: ""
  });
  const [cart, setCart] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [error, setError] = useState("");
  const [isAddressSaved, setIsAddressSaved] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const guestCart = JSON.parse(localStorage.getItem("guest_cart")) || [];
    const total = guestCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    setCart(guestCart);
    setTotalPrice(total);

    const savedAddress = JSON.parse(localStorage.getItem("guestAddress"));
    if (savedAddress) {
      setFormData(savedAddress);
      setIsAddressSaved(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let updated = value;

    if (["firstName", "lastName", "city", "state", "country"].includes(name)) {
      updated = updated.replace(/[^a-zA-Z\s]/g, "");
    }
    if (name === "phoneNumber") {
      updated = updated.replace(/\D/g, "").slice(0, 10);
    }
    if (name === "pincode") {
      updated = updated.replace(/\D/g, "").slice(0, 6);
    }

    setFormData({ ...formData, [name]: updated });
  };

  const validateAddress = () => {
    const required = ["firstName", "lastName", "phoneNumber", "email", "address", "city", "state", "country", "pincode"];
    for (let field of required) {
      if (!formData[field]) {
        setError(`Please fill in ${field}`);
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

  const handleSaveAddress = () => {
    if (!validateAddress()) return;
    localStorage.setItem("guestAddress", JSON.stringify(formData));
    setIsAddressSaved(true);
    alert("Address saved successfully.");
  };

  const handleEdit = () => {
    setIsAddressSaved(false);
  };

  const handlePayment = async () => {
    if (!formData || !formData.email) return setError("No address or email found.");
    if (cart.length === 0) return setError("Cart is empty.");

    setIsProcessing(true);
    setError("");

    try {
      const payload = {
        email: formData.email,
        totalAmount: totalPrice,
        address: formData,
        products: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
      };

      const { data } = await axios.post(`${API_URL}/api/guest-orders/create`, payload);

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: data.name,
        description: data.description,
        image: data.image,
        order_id: data.orderId,
        prefill: data.prefill,
        theme: data.theme,
        handler: function (response) {
          window.location.href = `/guest-success?orderId=${response.razorpay_order_id}&paymentId=${response.razorpay_payment_id}&signature=${response.razorpay_signature}`;
        },
        modal: {
          ondismiss: function () {
            setError("Payment was cancelled. Please try again.");
            setIsProcessing(false);
          },
        },
      };

      if (!window.Razorpay) {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => {
          const rzp = new window.Razorpay(options);
          rzp.open();
        };
        script.onerror = () => {
          setError("Failed to load Razorpay. Please try again.");
          setIsProcessing(false);
        };
        document.body.appendChild(script);
      } else {
        const rzp = new window.Razorpay(options);
        rzp.open();
      }

    } catch (err) {
      console.error("Payment creation error:", err);
      setError("Failed to initiate payment. Please try again.");
      setIsProcessing(false);
    }
  };

  const handleGuestCOD = async () => {
    if (!formData || !formData.email) return setError("No address or email found.");
    if (cart.length === 0) return setError("Cart is empty.");

    setIsProcessing(true);
    setError("");

    try {
      const payload = {
        email: formData.email,
        address: formData,
        products: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
      };

      const { data } = await axios.post(`${API_URL}/api/guest-orders/cod`, payload);
      localStorage.removeItem("guest_cart");
      localStorage.removeItem("guestAddress");

      window.location.href = `/guest-success?orderId=${data.orderId}&cod=true`;
    } catch (err) {
      console.error("COD error:", err);
      setError("Failed to place COD order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Guest Checkout</h2>
      {error && <p className="text-orange-500 mb-4">{error}</p>}

      {!isAddressSaved ? (
        <form className="grid grid-cols-1 gap-4">
          {Object.keys(formData).map((field) =>
            field === "address" ? (
              <textarea
                key={field}
                name={field}
                value={formData[field]}
                onChange={handleChange}
                placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                className="border p-2 rounded"
                rows="3"
              />
            ) : (
              <input
                key={field}
                name={field}
                value={formData[field]}
                onChange={handleChange}
                placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                className="border p-2 rounded"
                type={field === "email" ? "email" : "text"}
              />
            )
          )}
          <button
            type="button"
            onClick={handleSaveAddress}
            className="bg-green-600 text-white p-2 rounded hover:bg-green-700 transition-colors"
          >
            Save Address
          </button>
        </form>
      ) : (
        <div className="border p-4 rounded bg-green-50 mb-4">
          <p><strong>{formData.firstName} {formData.lastName}</strong></p>
          <p>{formData.address}, {formData.city}, {formData.state}, {formData.country} - {formData.pincode}</p>
          <p>Phone: {formData.phoneNumber} | Email: {formData.email}</p>
          {formData.landmark && <p>Landmark: {formData.landmark}</p>}
          <button
            onClick={handleEdit}
            className="bg-yellow-500 text-white px-3 py-1 mt-2 rounded hover:bg-yellow-600 transition-colors"
          >
            Edit
          </button>
        </div>
      )}

      <div className="mt-6">
        <h3 className="text-xl mb-2">Cart Summary</h3>
        <ul className="mb-4">
          {cart.map((item, i) => (
            <li key={i} className="flex justify-between py-1">
              <span>{item.title} x {item.quantity}</span>
              <span>₹{item.price * item.quantity}</span>
            </li>
          ))}
        </ul>
        <div className="border-t pt-2">
          <p className="font-bold text-lg mb-4">Total: ₹{totalPrice}</p>
        </div>

        <button
          onClick={handlePayment}
          className={`w-full p-3 rounded-lg text-white font-semibold ${
            !isAddressSaved || isProcessing
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-indigo-600 hover:bg-indigo-700 transition-colors"
          }`}
          disabled={!isAddressSaved || isProcessing}
        >
          {isProcessing ? "Processing..." : `Pay ₹${totalPrice} with Razorpay`}
        </button>

        <button
          onClick={handleGuestCOD}
          className={`w-full p-3 mt-3 rounded-lg text-white font-semibold ${
            !isAddressSaved || isProcessing
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700 transition-colors"
          }`}
          disabled={!isAddressSaved || isProcessing}
        >
          {isProcessing ? "Processing..." : `Place COD Order (₹${totalPrice})`}
        </button>
      </div>
    </div>
  );
};

export default GuestCheckout;
