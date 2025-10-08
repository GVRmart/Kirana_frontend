import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL;

const TrendingProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchTrendingProducts();
    loadWishlistItems();
  }, []);

  const fetchTrendingProducts = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/products/getallproducts`);
      const allProducts = response.data;

      if (Array.isArray(allProducts) && allProducts.length > 0) {
        const trending = allProducts.sort(() => 0.5 - Math.random()).slice(0, 8);
        setProducts(trending);
      }
    } catch (error) {
      console.error("Error fetching trending products:", error.response?.data || error);
      setError("Failed to load trending products.");
    } finally {
      setLoading(false);
    }
  };

  const loadWishlistItems = async () => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");

    if (!token || !userId) {
      const guestWishlist = JSON.parse(localStorage.getItem("guest_wishlist")) || [];
      setWishlistItems(guestWishlist.map(item => item.productId));
    } else {
      try {
        setWishlistLoading(true);
        const response = await axios.get(`${API_URL}/api/wishlist/getuserswishlist/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });

        const wishlistData = response.data.wishlist?.products || [];
        const productIds = wishlistData.map(item =>
          typeof item.productId === "object" ? item.productId._id || item.productId.id : item.productId
        );
        setWishlistItems(productIds);
      } catch (error) {
        console.error("Error fetching wishlist:", error);
        setWishlistItems([]);
      } finally {
        setWishlistLoading(false);
      }
    }
  };

  const isInWishlist = (productId) => wishlistItems.includes(productId);

  const addToCart = async (productId) => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");

    const selectedProduct = products.find((p) => p._id === productId || p.id === productId);
    if (!selectedProduct) return alert("Product not found.");

    if (!token || !userId) {
      const guestCart = JSON.parse(localStorage.getItem("guest_cart")) || [];
      const existingIndex = guestCart.findIndex((item) => item.productId === productId);

      if (existingIndex > -1) {
        guestCart[existingIndex].quantity += 1;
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

    try {
      const payload = { userId, productId, quantity: 1 };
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
        alert("Failed to add product to cart.");
      }
    }
  };

  const toggleWishlist = async (productId) => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");
    const selectedProduct = products.find((p) => p._id === productId || p.id === productId);
    const isCurrentlyInWishlist = isInWishlist(productId);

    if (!selectedProduct) return alert("Product not found.");

    if (!token || !userId) {
      const guestWishlist = JSON.parse(localStorage.getItem("guest_wishlist")) || [];

      if (isCurrentlyInWishlist) {
        const updatedWishlist = guestWishlist.filter((item) => item.productId !== productId);
        localStorage.setItem("guest_wishlist", JSON.stringify(updatedWishlist));
        setWishlistItems(wishlistItems.filter(id => id !== productId));
        alert("Product removed from wishlist!");
      } else {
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

    try {
      if (isCurrentlyInWishlist) {
        await axios.delete(`${API_URL}/api/wishlist/remove/${productId}?userId=${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWishlistItems(wishlistItems.filter(id => id !== productId));
        alert("Product removed from wishlist!");
      } else {
        const payload = { userId, productId };
        await axios.post(`${API_URL}/api/wishlist/add`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        setWishlistItems([...wishlistItems, productId]);
        alert("Product added to wishlist!");
      }
    } catch (error) {
      console.error("Wishlist toggle error:", error);
      if (error.response?.status === 401) {
        alert("Authentication failed. Please log in again.");
        navigate("/login");
      } else if (error.response?.status === 409) {
        alert("Product already in wishlist!");
      } else {
        alert("Failed to update wishlist.");
      }
    }
  };

  const handleBuyNow = (product) => {
    if (!product || (!product._id && !product.id)) {
      alert("Product information missing.");
      return;
    }
    navigate("/buynow", { state: { product } });
  };

  return (
    <div className="p-6 text-center">
      <h2 className="text-2xl font-bold mb-6 text-slate-800">Trending Products</h2>

      {loading && <p className="text-center text-slate-600">Loading trending products...</p>}
      {error && <p className="text-orange-500 text-center">{error}</p>}

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
        {products.map((product) => (
          <div
            key={product._id || product.id}
            className="bg-white border border-orange-200 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-4 flex flex-col h-[360px] relative"
          >
            <button
              onClick={() => toggleWishlist(product._id || product.id)}
              disabled={wishlistLoading}
              className={`absolute top-2 right-2 p-2 rounded-full z-10 ${
                isInWishlist(product._id || product.id)
                  ? "text-orange-500 bg-white shadow-md"
                  : "text-gray-400 bg-white hover:text-orange-400"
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
                className="w-full h-[160px] object-cover rounded-md mb-3 hover:scale-105 transition-transform duration-300"
              />
            </Link>

            <h6 className="text-md font-semibold text-slate-800">{product.title}</h6>

            <p className={`text-sm mt-1 ${product.stock > 0 ? "text-emerald-600" : "text-orange-600"}`}>
              {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </p>

            {product.stock > 0 && product.stock <= 3 && (
              <p className="text-xs text-amber-600">Only {product.stock} left!</p>
            )}

            <div className="mt-auto">
              <p className="text-slate-700 text-lg font-medium mb-2">₹{product.price}</p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => addToCart(product._id || product.id)}
                  className={`rounded-md px-4 py-2 text-white ${
                    product.stock > 0
                      ? "bg-orange-500 hover:bg-orange-600"
                      : "bg-slate-400 cursor-not-allowed"
                  }`}
                  disabled={product.stock <= 0}
                >
                  Add to Cart
                </button>

                <button
                  onClick={() => handleBuyNow(product)}
                  className={`rounded-md px-4 py-2 text-black ${
                    product.stock > 0
                      ? "bg--500 hover:bg--600"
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

export default TrendingProducts;
