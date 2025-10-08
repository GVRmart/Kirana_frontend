import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Link } from "react-router-dom";
const API_URL = process.env.REACT_APP_API_URL;

const SearchResults = () => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const query = new URLSearchParams(search).get("query");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query) return;

      setLoading(true);
      try {
        const response = await axios.get(
          `${API_URL}/api/products/search?query=${encodeURIComponent(query)}`
        );
        setResults(response.data || []);
      } catch (error) {
        console.error("Error fetching search results:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  const addToCart = async (productId) => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");

    const selectedProduct = results.find(
      (p) => p._id === productId || p.id === productId
    );

    if (!selectedProduct) {
      alert("Product not found.");
      return;
    }

    if (!token || !userId) {
      // Guest cart logic
      const guestCart = JSON.parse(localStorage.getItem("guest_cart")) || [];
      const existingIndex = guestCart.findIndex(
        (item) => item.productId === productId
      );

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
const handleBuyNow = (product) => {
    
    if (!product || (!product._id && !product.id)) {
      alert("Product information is missing. Please try again.");
      return;
    }
    
    navigate("/buynow", { state: { product } });
  };
  return (
    <div className="pt-24 px-4 md:px-12">
      <h2 className="text-2xl font-semibold mb-4 text-slate-800">
        Search results for "{query}"
      </h2>

      {loading && <p className="text-center text-slate-600">Loading products...</p>}

      {!loading && results.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {results.map((product) => (
            <div
              key={product._id || product.id}
              className="bg-white border border-orange-200 shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-lg overflow-hidden p-4 flex flex-col h-full"
            >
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

              <div className="mt-auto flex justify-between items-center pt-2">
                <p className="text-slate-700 text-lg font-medium">₹ {product.price}</p>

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
          ))}
        </div>
      )}

      {!loading && results.length === 0 && (
        <p className="text-center text-slate-600">No products found.</p>
      )}
    </div>
  );
};

export default SearchResults;