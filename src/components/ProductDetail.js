import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL;

const ProductDetails = () => {
  const { id } = useParams(); // Get product ID from URL
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/products/getproduct/${id}`);
        setProduct(response.data);
      } catch (error) {
        console.error("Failed to load product:", error);
        alert("Product not found.");
        navigate("/"); // Redirect to homepage or show fallback
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, navigate]);

  if (loading) {
    return <div className="text-center py-10 text-slate-600">Loading product details...</div>;
  }

  if (!product) {
    return <div className="text-center py-10 text-red-500">Product not found.</div>;
  }

  const addToCart = async () => {
    const token = localStorage.getItem("token");
    const userId = sessionStorage.getItem("userid");

    if (!token || !userId) {
      const guestCart = JSON.parse(localStorage.getItem("guest_cart")) || [];
      const existingIndex = guestCart.findIndex(
        (item) => item.productId === product._id || item.productId === product.id
      );

      if (existingIndex > -1) {
        guestCart[existingIndex].quantity += 1;
      } else {
        guestCart.push({
          productId: product._id || product.id,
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

    try {
      const payload = {
        userId,
        productId: product._id || product.id,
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
        alert("Failed to add product to cart.");
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md border border-orange-100">
      <h1 className="text-3xl font-bold mb-6 text-slate-800">{product.title}</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <img
          src={
            product.image
              ? product.image.startsWith("http")
                ? product.image
                : `${API_URL}${product.image}`
              : "https://via.placeholder.com/400"
          }
          alt={product.title}
          className="w-full max-h-[500px] object-contain rounded-md border border-orange-200"
        />

        <div className="space-y-4">
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="mb-2">
              <span className="font-semibold text-slate-700">Price:</span>{" "}
              <span className="text-2xl font-bold text-orange-600">₹{product.price}</span>
            </p>
          </div>

          <p className="mb-2">
            <span className="font-semibold text-slate-700">Category:</span>{" "}
            <span className="text-slate-600">
              {product.categories?.length > 0 ? product.categories.join(", ") : "N/A"}
            </span>
          </p>

          <p className="mb-2">
            <span className="font-semibold text-slate-700">Availability:</span>{" "}
            <span className={product.stock > 0 ? "text-emerald-600 font-medium" : "text-red-600 font-medium"}>
              {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </span>
          </p>

          {product.stock > 0 && product.stock <= 3 && (
            <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
              <p className="text-amber-700 text-sm font-medium">
                ⚠️ Hurry! Only {product.stock} left in stock
              </p>
            </div>
          )}

          <div className="mt-4">
            <span className="font-semibold text-slate-700">Description:</span>
            <p className="mt-2 text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg">
              {product.description || "No description available."}
            </p>
          </div>

          <button
            onClick={addToCart}
            disabled={product.stock <= 0}
            className={`mt-6 w-full px-6 py-3 rounded-md text-white font-medium text-lg transition-all ${
              product.stock > 0
                ? "bg-orange-600 hover:bg-orange-700 active:bg-orange-800 hover:shadow-lg"
                : "bg-slate-400 cursor-not-allowed"
            }`}
          >
            {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;