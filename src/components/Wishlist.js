import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "./Header";
import { useNavigate } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL;

const isGuestUser = () => {
  return !localStorage.getItem("token") || !sessionStorage.getItem("userid");
};

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchWishlistItems = async () => {
    setLoading(true);
    try {
      if (isGuestUser()) {
        const guestWishlist = JSON.parse(localStorage.getItem("guest_wishlist")) || [];
        setWishlistItems(guestWishlist);
      } else {
        const token = localStorage.getItem("token");
        const userId = sessionStorage.getItem("userid");

        const response = await axios.get(`${API_URL}/api/wishlist/getuserswishlist/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const products = response.data.wishlist?.products || [];
        setWishlistItems(products);
      }
    } catch (err) {
      console.error("Error fetching wishlist:", err);
      if (err.response?.status === 401) {
        alert("Authentication failed. Please log in again.");
        navigate("/login");
      } else {
        setError("Failed to load wishlist.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlistItems();
  }, []);

  const getProductId = (item) => {
    if (item.productId && typeof item.productId === "object") {
      return item.productId._id || item.productId.id;
    }
    return item.productId;
  };

  const removeGuestWishlistItem = (index) => {
    const updated = [...wishlistItems];
    updated.splice(index, 1);
    localStorage.setItem("guest_wishlist", JSON.stringify(updated));
    setWishlistItems(updated);
  };

  const removeLoggedInWishlistItem = async (item) => {
    try {
      const token = localStorage.getItem("token");
      const userId = sessionStorage.getItem("userid");
      const productId = getProductId(item);

      const response = await axios.delete(`${API_URL}/api/wishlist/remove/${productId}?userId=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Show success message
      alert(response.data?.message || "Product removed from wishlist!");
      
      // Refresh the wishlist
      fetchWishlistItems();
    } catch (err) {
      console.error("Error removing wishlist item:", err);
      if (err.response?.status === 401) {
        alert("Authentication failed. Please log in again.");
        navigate("/login");
      } else {
        setError("Failed to remove item from wishlist.");
        alert("Failed to remove item from wishlist. Please try again.");
      }
    }
  };

  const addToCart = async (item) => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");
    const product = isGuestUser() ? item : item.productId;
    const productId = isGuestUser() ? item.productId : getProductId(item);

    if (!token || !userId) {
      // Guest cart logic
      const guestCart = JSON.parse(localStorage.getItem("guest_cart")) || [];
      const existingIndex = guestCart.findIndex((cartItem) => cartItem.productId === productId);

      if (existingIndex > -1) {
        guestCart[existingIndex].quantity += 1;
      } else {
        guestCart.push({
          productId: productId,
          title: product.title,
          price: product.price,
          image: product.image,
          quantity: 1,
        });
      }

      localStorage.setItem("guest_cart", JSON.stringify(guestCart));
      alert("Product added to cart!");
      return;
    }

    // Logged-in user
    try {
      const payload = {
        userId,
        productId,
        quantity: 1,
      };

      const response = await axios.post(`${API_URL}/api/cart/add`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      alert(response.data?.message || "Product added to cart!");
    } catch (error) {
      console.error("Add to cart error:", error);
      if (error.response?.status === 401) {
        alert("Authentication failed. Please log in again.");
        navigate("/login");
      } else {
        alert("Failed to add product to cart. Please try again.");
      }
    }
  };

  const totalValue = wishlistItems.reduce(
    (total, item) =>
      total + (isGuestUser() ? item.price : item.productId?.price || 0),
    0
  );

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 pt-20 relative">
        <Header />
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          <p className="mt-2 text-gray-600">Loading wishlist...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 pt-20 relative">
      <Header />
      <h2 className="text-2xl font-bold mb-6 text-center">Your Wishlist</h2>

      {error ? (
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={fetchWishlistItems}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded"
          >
            Retry
          </button>
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="text-center">
          <p className="text-gray-600 mb-4">Your wishlist is empty.</p>
          <button
            onClick={() => navigate("/")}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((item, index) => {
              const product = isGuestUser() ? item : item.productId;
              const image = product?.image || "https://via.placeholder.com/150";
              const title = product?.title || "Unknown Product";
              const price = product?.price || 0;
              const stock = product?.stock || 0;

              return (
                <div
                  key={isGuestUser() ? index : getProductId(item)}
                  className="bg-white border border-orange-200 rounded-lg shadow-md p-4 flex flex-col"
                >
                  <img
                    src={image.startsWith("http") ? image : `${API_URL}${image}`}
                    alt={title}
                    className="w-full h-48 object-cover rounded-md mb-4"
                  />
                  <h4 className="font-semibold text-lg text-center text-slate-800 mb-2">{title}</h4>
                  <p className="text-center text-slate-600 text-xl font-medium mb-2">₹{price}</p>
                  
                  <p className={`text-sm text-center font-medium mb-4 ${
                    stock > 0 ? "text-emerald-600" : "text-red-600"
                  }`}>
                    {stock > 0 ? "In Stock" : "Out of Stock"}
                  </p>

                  <div className="flex justify-center gap-3 mt-auto">
                    <button
                      className={`px-4 py-2 rounded transition-colors duration-200 ${
                        stock > 0 
                          ? "bg-orange-500 hover:bg-orange-600 text-white" 
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                      onClick={() => addToCart(item)}
                      disabled={stock <= 0}
                    >
                      Add to Cart
                    </button>
                    <button
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition-colors duration-200"
                      onClick={() =>
                        isGuestUser()
                          ? removeGuestWishlistItem(index)
                          : removeLoggedInWishlistItem(item)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 p-4 bg-orange-50 rounded-lg">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-slate-800">
                Total Items: {wishlistItems.length}
              </h3>
              <h3 className="text-lg font-semibold text-slate-800">
                Total Value: ₹{totalValue.toFixed(2)}
              </h3>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Wishlist;