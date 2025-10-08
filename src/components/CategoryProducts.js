import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "./Header";
import { Link, useNavigate } from "react-router-dom";
const API_URL = process.env.REACT_APP_API_URL;

const CategoryProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryName, setCategoryName] = useState("Products");
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchCategoryProducts();
    loadWishlistItems();
  }, []);

  const fetchCategoryProducts = async () => {
    try {
      // You can change 'planter' to any category like 'fruits', 'vegetables', 'dairy', etc.
      const response = await axios.get(`${API_URL}/api/products/category/RICE & GRAINS`);
      setProducts(response.data);
      setCategoryName("Fresh Fruits"); // Update this based on your category
    } catch (error) {
      console.error("Error fetching category products:", error.response?.data || error);
      setError("Failed to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadWishlistItems = async () => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");

    if (!token || !userId) {
      // Load guest wishlist from localStorage
      const guestWishlist = JSON.parse(localStorage.getItem("guest_wishlist")) || [];
      setWishlistItems(guestWishlist.map(item => item.productId));
    } else {
      // For logged-in users, fetch wishlist from server using the same endpoint as Wishlist component
      try {
        setWishlistLoading(true);
        const response = await axios.get(`${API_URL}/api/wishlist/getuserswishlist/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
        
        // Extract productIds from the wishlist data structure
        const wishlistData = response.data.wishlist?.products || [];
        const productIds = wishlistData.map(item => {
          if (item.productId && typeof item.productId === "object") {
            return item.productId._id || item.productId.id;
          }
          return item.productId;
        });
        setWishlistItems(productIds);
      } catch (error) {
        console.error("Error fetching wishlist:", error);
        // Fallback to empty wishlist on error
        setWishlistItems([]);
      } finally {
        setWishlistLoading(false);
      }
    }
  };

  const isInWishlist = (productId) => {
    return wishlistItems.includes(productId);
  };

  const addToCart = async (productId) => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");

    const selectedProduct = products.find((p) => p._id === productId || p.id === productId);
    if (!selectedProduct) {
      alert("Product not found.");
      return;
    }

    if (!token || !userId) {
      // Guest user - store cart in localStorage
      const guestCart = JSON.parse(localStorage.getItem("guest_cart")) || [];

      const existingItemIndex = guestCart.findIndex((item) => item.productId === productId);
      if (existingItemIndex > -1) {
        guestCart[existingItemIndex].quantity += 1;
      } else {
        guestCart.push({
          productId: selectedProduct._id || selectedProduct.id,
          title: selectedProduct.title,
          price: selectedProduct.price,
          image: selectedProduct.image,
          quantity: 1,
        });
      }

      localStorage.setItem("guest_cart", JSON.stringify(guestCart));
      alert("Product added to cart!");
      return;
    }

    // Logged-in user - use backend cart API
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
      } else if (error.response?.status === 403) {
        alert("Access denied.");
      } else {
        alert("Failed to add product to cart. Please try again.");
      }
    }
  };

  const toggleWishlist = async (productId) => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");

    const selectedProduct = products.find((p) => p._id === productId || p.id === productId);
    if (!selectedProduct) {
      alert("Product not found.");
      return;
    }

    const isCurrentlyInWishlist = isInWishlist(productId);

    if (!token || !userId) {
      // Guest wishlist logic
      const guestWishlist = JSON.parse(localStorage.getItem("guest_wishlist")) || [];
      
      if (isCurrentlyInWishlist) {
        // Remove from wishlist
        const updatedWishlist = guestWishlist.filter((item) => item.productId !== productId);
        localStorage.setItem("guest_wishlist", JSON.stringify(updatedWishlist));
        setWishlistItems(wishlistItems.filter(id => id !== productId));
        alert("Product removed from wishlist!");
      } else {
        // Add to wishlist
        guestWishlist.push({
          productId: selectedProduct._id || selectedProduct.id,
          title: selectedProduct.title,
          price: selectedProduct.price,
          image: selectedProduct.image,
          addedAt: new Date().toISOString(),
        });
        localStorage.setItem("guest_wishlist", JSON.stringify(guestWishlist));
        setWishlistItems([...wishlistItems, productId]);
        alert("Product added to wishlist!");
      }
      return;
    }

    // Logged-in user - handle wishlist via API using the same endpoints as Wishlist component
    try {
      if (isCurrentlyInWishlist) {
        // Remove from wishlist - using the same endpoint as Wishlist component
        const response = await axios.delete(`${API_URL}/api/wishlist/remove/${productId}?userId=${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Update local wishlist state immediately
        setWishlistItems(wishlistItems.filter(id => id !== productId));
        
        alert(response.data?.message || "Product removed from wishlist!");
      } else {
        // Add to wishlist
        const payload = {
          userId,
          productId,
        };

        const response = await axios.post(`${API_URL}/api/wishlist/add`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        // Update local wishlist state immediately
        setWishlistItems([...wishlistItems, productId]);
        
        alert(response.data?.message || "Product added to wishlist!");
      }
    } catch (error) {
      console.error("Wishlist toggle error:", error);
      if (error.response?.status === 401) {
        alert("Authentication failed. Please log in again.");
        navigate("/login");
      } else if (error.response?.status === 409) {
        alert("Product is already in your wishlist!");
      } else {
        alert(`Failed to ${isCurrentlyInWishlist ? 'remove from' : 'add to'} wishlist. Please try again.`);
      }
    }
  };
const handleBuyNow = (product) => {
    
    if (!product || (!product._id && !product.id)) {
      alert("Product information is missing. Please try again.");
      return;
    }
    
    navigate("/buynow", { state: { product } });
  };
  return (
    <div className="container mx-auto px-4">
      <Header />
      <h2 className="text-3xl font-bold text-center my-6 text-slate-800">{categoryName}</h2>

      {loading && <p className="text-center text-slate-600">Loading products...</p>}
      {error && <p className="text-orange-500 text-center">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <div
            key={product._id || product.id}
            className="bg-white border border-orange-200 shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-lg overflow-hidden p-4 flex flex-col h-full relative"
          >
            {/* Wishlist Heart Button */}
            <button
              onClick={() => toggleWishlist(product._id || product.id)}
              disabled={wishlistLoading}
              className={`absolute top-2 right-2 p-2 rounded-full transition-colors duration-200 z-10 ${
                isInWishlist(product._id || product.id)
                  ? "text-orange-500 hover:text-orange-600 bg-white shadow-md"
                  : "text-gray-400 hover:text-orange-400 bg-white bg-opacity-80 hover:bg-opacity-100 shadow-sm"
              } ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              aria-label={`${isInWishlist(product._id || product.id) ? 'Remove from' : 'Add to'} wishlist`}
            >
              <svg
                className="w-5 h-5"
                fill={isInWishlist(product._id || product.id) ? "currentColor" : "none"}
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </button>

            <Link to={`/product/${product._id || product.id}`}>
              <img
                src={
                  product.image
                    ? product.image.startsWith("http")
                      ? product.image
                      : `${API_URL}${product.image}`
                    : "https://via.placeholder.com/150"
                }
                alt={product.title}
                className="w-full h-40 object-cover rounded-md hover:scale-105 transition-transform duration-300"
              />
            </Link>

            <Link to={`/product/${product._id || product.id}`}>
              <h3 className="text-lg font-semibold text-center mt-2 text-slate-800 hover:text-orange-600 hover:underline transition-colors duration-200">
                {product.title}
              </h3>
            </Link>

            <p
              className={`text-sm font-medium text-center mt-1 ${
                product.stock > 0 ? "text-emerald-600" : "text-orange-600"
              }`}
            >
              {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </p>

            {product.stock <= 3 && product.stock > 0 && (
              <p className="text-xs text-amber-600 text-center">
                Only {product.stock} left!
              </p>
            )}

               <div className="mt-auto">
              <p className="text-slate-700 text-lg font-medium text-center">₹{product.price}</p>
              <div className="flex flex-col gap-2 mt-2">
                <button
                  onClick={() => addToCart(product._id || product.id)}
                  className={`w-full rounded-md px-4 py-2 text-white text-sm ${
                    product.stock > 0 
                      ? "bg-orange-500 hover:bg-orange-600 active:bg-orange-700" 
                      : "bg-slate-400 cursor-not-allowed"
                  }`}
                  disabled={product.stock <= 0}
                >
                  Add to Cart
                </button>
                <button
                  onClick={() => handleBuyNow(product)}
                  className={`w-full rounded-md px-4 py-2 text-black text-sm ${
                    product.stock > 0 
                      ? "bg--500 hover:bg--600 active:bg--700" 
                      : "bg-slate-400 cursor-not-allowed"
                  }`}
                  disabled={product.stock <= 0}
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryProducts;