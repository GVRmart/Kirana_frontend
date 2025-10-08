import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, ShoppingCart, User, Search, Heart } from "lucide-react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

const Header = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const username = sessionStorage.getItem("username");
    setIsLoggedIn(!!token && !!username);
    
    if (token && username) {
      fetchCartItems();
      fetchWishlistCount();
    } else {
      // For guest users, get wishlist count from localStorage
      const guestWishlist = JSON.parse(localStorage.getItem("guest_wishlist")) || [];
      setWishlistCount(guestWishlist.length);
    }

    // Listen for wishlist changes in localStorage (for guest users)
    const handleStorageChange = () => {
      if (!isLoggedIn) {
        const guestWishlist = JSON.parse(localStorage.getItem("guest_wishlist")) || [];
        setWishlistCount(guestWishlist.length);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events for same-tab updates
    window.addEventListener('wishlistUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('wishlistUpdated', handleStorageChange);
    };
  }, [isLoggedIn]);

  const fetchCartItems = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = sessionStorage.getItem("userid");

      const response = await axios.get(`${API_URL}/api/cart/getusercart/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const products = response.data?.cart?.products;
      setCartItems(Array.isArray(products) ? products : []);
    } catch (error) {
      console.error("Error fetching cart items:", error);
      setCartItems([]);
    }
  };

  const fetchWishlistCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const userId = sessionStorage.getItem("userid");

      const response = await axios.get(`${API_URL}/api/wishlist/getuserswishlist/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const wishlistProducts = response.data.wishlist?.products || [];
      setWishlistCount(wishlistProducts.length);
    } catch (error) {
      console.error("Error fetching wishlist count:", error);
      setWishlistCount(0);
    }
  };

  const handleSearch = (e) => setSearchQuery(e.target.value);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
      setShowMobileSearch(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("userid");
    sessionStorage.removeItem("username");
    setIsLoggedIn(false);
    setShowDropdown(false);
    setWishlistCount(0);
    navigate("/login");
  };

  return (
    <header className="w-full bg-white shadow-md fixed top-0 left-0 z-50">
      <nav className="flex justify-between items-center px-6 py-4 md:px-10 relative">
        <Link to="/" className="text-2xl font-bold text-blue-600 flex items-center gap-2">
          🛒 KiranaKart
        </Link>

        <ul className="hidden md:flex space-x-6">
          {[
            { name: "Home", path: "/" },
            { name: "Groceries", path: "/shop" },
            { name: "Daily Needs", path: "/Dailyneeds" },
            // { name: "Shop", path: "/shop" },
            // { name: "Offers", path: "/offers" },
            // { name: "Bulk Orders", path: "/bulk-orders" }
          ].map(({ name, path }) => (
            <li key={name}>
              <Link to={path} className="text-gray-700 hover:text-blue-600 transition font-medium">
                {name}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center space-x-4">
          {/* Desktop Search */}
          <div className="hidden md:block relative">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              onKeyDown={handleKeyDown}
              placeholder="Search for rice, dal, oil..."
              className="px-4 py-2 pl-10 border border-gray-300 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>

          {/* Mobile Search Icon */}
          <button
            className="md:hidden text-gray-600 hover:text-blue-600"
            onClick={() => setShowMobileSearch(!showMobileSearch)}
          >
            <Search size={24} />
          </button>

          {/* Wishlist with item count */}
          <div className="relative">
            <Heart
              className="text-gray-600 hover:text-red-500 cursor-pointer transition-colors"
              onClick={() => navigate("/wishlist")}
              size={24}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                {wishlistCount}
              </span>
            )}
          </div>

          {/* Cart with item count */}
          <div className="relative">
            <ShoppingCart
              className="text-gray-600 hover:text-blue-600 cursor-pointer"
              onClick={() => navigate("/cart")}
              size={24}
            />
            {cartItems.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                {cartItems.length}
              </span>
            )}
          </div>

          {!isLoggedIn ? (
            <User
              className="text-gray-600 hover:text-blue-600 cursor-pointer"
              onClick={() => navigate("/login")}
              size={24}
            />
          ) : (
            <div className="relative">
              <User
                className="text-gray-600 hover:text-blue-600 cursor-pointer"
                onClick={() => setShowDropdown(!showDropdown)}
                size={24}
              />
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg border z-50">
                  <button 
                    onClick={() => { navigate("/profile"); setShowDropdown(false); }} 
                    className="block w-full text-left px-4 py-3 hover:bg-gray-50 border-b"
                  >
                    👤 My Profile
                  </button>
                  <button 
                    onClick={() => { navigate("/myorders"); setShowDropdown(false); }} 
                    className="block w-full text-left px-4 py-3 hover:bg-gray-50 border-b"
                  >
                    📦 My Orders
                  </button>
                  <button 
                    onClick={() => { navigate("/wishlist"); setShowDropdown(false); }} 
                    className="block w-full text-left px-4 py-3 hover:bg-gray-50 border-b"
                  >
                    ❤️ Wishlist ({wishlistCount})
                  </button>
                  <button 
                    onClick={logout} 
                    className="block w-full text-left px-4 py-3 text-red-500 hover:bg-red-50 rounded-b-lg"
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Hamburger */}
          <button className="md:hidden text-gray-700" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </nav>

      {/* Mobile Search Input */}
      {showMobileSearch && (
        <div className="md:hidden px-4 pb-3 bg-white shadow">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              onKeyDown={handleKeyDown}
              placeholder="Search for rice, dal, oil..."
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden flex flex-col items-center bg-white py-4 shadow-md border-t">
          {[
            { name: "🏠 Home", path: "/" },
            { name: "🛒 Groceries", path: "/shop" },
            { name: "🧴 Daily Needs", path: "/Dailyneeds" },
            // { name: "🏷️ Offers", path: "/offers" },
            // { name: "📦 Bulk Orders", path: "/bulk-orders" },
            { name: `❤️ Wishlist (${wishlistCount})`, path: "/wishlist" }
          ].map(({ name, path }) => (
            <Link
              key={name}
              to={path}
              className="py-3 px-4 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg w-full text-center font-medium"
              onClick={() => setMenuOpen(false)}
            >
              {name}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
};

export default Header;