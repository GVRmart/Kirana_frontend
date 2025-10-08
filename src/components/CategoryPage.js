import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

const CategoryPage = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        // Remove token requirement for fetching products (guest access)
        const response = await axios.get(
          `${API_URL}/api/products/category/${category}`
        );
        setProducts(response.data || []);
      } catch (error) {
        console.error("Failed to load category products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryProducts();
  }, [category]);

  const addToCart = async (productId) => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");

    const selectedProduct = products.find(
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
      } else if (error.response?.status === 403) {
        alert("Access denied.");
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
      <h2 className="text-2xl font-semibold mb-4">
        Products in "{category}"
      </h2>

      {loading && <p>Loading products...</p>}

      {!loading && products.length === 0 && <p>No products found.</p>}

      {!loading && products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product._id || product.id}
              className="border rounded-lg p-4 hover:shadow-lg transition flex flex-col"
            >
              <img
                src={
                  product.image?.startsWith("http")
                    ? product.image
                    : `${API_URL}${product.image}`
                }
                alt={product.title}
                className="w-full h-48 object-cover rounded mb-2"
              />
              <h3 className="text-lg font-bold">{product.title}</h3>
              <p
                className={`text-sm mt-1 ${
                  product.stock > 0 ? "text-green-600" : "text-orange-600"
                }`}
              >
                {product.stock > 0 ? "In Stock" : "Out of Stock"}
              </p>
              {product.stock > 0 && product.stock <= 3 && (
                <p className="text-xs text-orange-500">
                  Only {product.stock} left!
                </p>
              )}

              <div className="mt-auto">
                <p className="text-slate-700 text-lg font-medium text-center">
                  ₹{product.price}
                </p>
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
                    className={`w-full rounded-md px-4 py-2 text-white text-sm ${
                      product.stock > 0
                        ? "bg-green-500 hover:bg-green-600 active:bg-green-700"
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
      )}
    </div>
  );
};

export default CategoryPage;