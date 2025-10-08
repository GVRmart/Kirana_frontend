import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const BestSelling = () => {
  const navigate = useNavigate();
  const [loadingCategory, setLoadingCategory] = useState(null);

  const products = [
    {
      name: "PREMIUM BASMATI RICE",
      img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop&crop=center",
    },
    {
      name: "ORGANIC TURMERIC POWDER",
      img: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&h=400&fit=crop&crop=center",
    },
    {
      name: "PURE MUSTARD OIL",
      img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop&crop=center",
    },
    {
      name: "MASOOR DAL",
      img: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=400&fit=crop&crop=center",
    },
    {
      name: "ASSAM TEA LEAVES",
      img: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=400&fit=crop&crop=center",
    },
    {
      name: "WHOLE WHEAT FLOUR",
      img: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&h=400&fit=crop&crop=center",
    },
  ];

  const handleNavigate = (category) => {
    setLoadingCategory(category);
    navigate(`/category/${category}`);
  };

  return (
    <section className="py-16 bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-800 via-gray-700 to-blue-600 bg-clip-text text-transparent mb-4">
            Best Selling Products
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-green-500 mx-auto rounded-full"></div>
          <p className="text-gray-600 mt-4 text-lg max-w-2xl mx-auto">
            Discover our most popular and trusted products, loved by thousands of customers
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-12">
          {products.map((product, index) => (
            <div
              key={index}
              className="group relative flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer transform hover:-translate-y-2 border border-gray-100"
              onClick={() => handleNavigate(product.name)}
            >
              {/* Background Gradient Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              {/* Image Container */}
              <div className="relative z-10 mb-4">
                <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full overflow-hidden shadow-lg group-hover:shadow-xl transition-shadow duration-300 border-4 border-white">
                  <img
                    src={product.img}
                    alt={product.name}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                
                {/* Decorative Ring */}
                <div className="absolute -inset-2 rounded-full border-2 border-transparent bg-gradient-to-r from-blue-600 to-green-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
              </div>

              {/* Product Name */}
              <h3 className="relative z-10 text-xs sm:text-sm md:text-base font-bold text-gray-800 text-center leading-tight mb-2 group-hover:text-blue-600 transition-colors duration-300">
                {product.name}
              </h3>

              {/* Loading State */}
              {loadingCategory === product.name && (
                <div className="relative z-10 flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs text-blue-600 font-medium">Loading...</span>
                </div>
              )}

              {/* Hover Effect - Arrow */}
              <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <a
            href="/shop"
            className="group inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-bold py-4 px-8 rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-lg">View All Products</span>
            <svg 
              className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-300" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>

        {/* Optional "See all →" styled link */}
        <div className="text-center mt-8">
          <a
            href="/shop"
            className="text-blue-600 font-semibold text-lg hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            See all →
          </a>
        </div>
      </div>
    </section>
  );
};

export default BestSelling;
