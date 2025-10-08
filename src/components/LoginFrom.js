import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShoppingBag, User } from "lucide-react";

const API_URL = process.env.REACT_APP_API_URL;

export default function SignIn() {
  const [loginType, setLoginType] = useState("email");
  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleUsernameChange = (e) => {
    if (loginType === "email") {
      setUsername(e.target.value);
    } else {
      setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10));
    }
  };

  const handlePasswordChange = (e) => setPassword(e.target.value);

  const redirectUser = (role, username) => {
    if (role === "ADMIN") {
      navigate("/admin");
    } else {
      navigate("/", { state: { username } });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload =
      loginType === "email" ? { username, password } : { phoneNumber, password };

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const isJson = response.headers.get("content-type")?.includes("application/json");
      const data = isJson ? await response.json() : await response.text();

      if (!response.ok) {
        const errorMsg = typeof data === "string" ? data : data.message || "Invalid credentials";
        setErrorMessage(errorMsg);
        return;
      }

      if (!data.token) {
        setErrorMessage("Login successful but missing token. Please try again.");
        return;
      }

      // Store login session
      localStorage.setItem("token", data.token);
      sessionStorage.setItem("role", data.role);
      sessionStorage.setItem("userid", data.userid);
      sessionStorage.setItem("username", data.username);

      const token = data.token;
      const userId = data.userid;

      const guestCart = JSON.parse(localStorage.getItem("guest_cart")) || [];
      const guestWishlist = JSON.parse(localStorage.getItem("guest_wishlist")) || [];

      const cartErrors = [];
      const wishlistErrors = [];

      const addCartItemsSequentially = async () => {
        for (let item of guestCart) {
          try {
            const res = await fetch(`${API_URL}/api/cart/add`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                userId,
                productId: item.productId,
                quantity: item.quantity || 1,
              }),
            });
            if (!res.ok) {
              const err = await res.json();
              throw new Error(err.message || `Failed to add cart item: ${item.title}`);
            }
          } catch (err) {
            cartErrors.push({ title: item.title || "Unknown", error: err.message });
          }
        }
      };

      const addWishlistItemsSequentially = async () => {
        for (let item of guestWishlist) {
          try {
            const res = await fetch(`${API_URL}/api/wishlist/add`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                userId,
                productId: item.productId,
              }),
            });
            if (!res.ok) {
              const err = await res.json();
              throw new Error(err.message || `Failed to add wishlist item: ${item.title}`);
            }
          } catch (err) {
            wishlistErrors.push({ title: item.title || "Unknown", error: err.message });
          }
        }
      };

      await addCartItemsSequentially();
      await addWishlistItemsSequentially();

      if (cartErrors.length || wishlistErrors.length) {
        const cartText = cartErrors.map(e => `${e.title}: ${e.error}`).join("\n");
        const wishlistText = wishlistErrors.map(e => `${e.title}: ${e.error}`).join("\n");
        setErrorMessage(`Some items couldn't be added:\n${cartText}\n${wishlistText}`);
      } else {
        // ✅ Clear guest cart/wishlist from localStorage only if no errors
        localStorage.removeItem("guest_cart");
        localStorage.removeItem("guest_wishlist");
      }

      redirectUser(data.role, username);
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage("Error during login: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-amber-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-3 rounded-full shadow-lg">
              <ShoppingBag className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Kiran Shop</h1>
          <p className="text-slate-600">Welcome back! Please sign in to your account</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-xl p-8">
          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-400 rounded-lg">
              <p className="text-sm text-red-700 whitespace-pre-wrap">{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="username" className="block text-sm font-medium text-slate-700">
                {loginType === "email" ? "Email Address" : "Phone Number"}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type={loginType === "email" ? "email" : "tel"}
                  value={loginType === "email" ? username : phoneNumber}
                  onChange={handleUsernameChange}
                  className="block w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-white/50"
                  placeholder={loginType === "email" ? "Enter your email" : "Enter your phone number"}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handlePasswordChange}
                  className="block w-full pl-4 pr-12 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 bg-white/50"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-sm text-orange-600 hover:text-orange-700 font-medium transition-colors"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold py-3 px-4 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200"
            >
              Sign In
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="text-center mb-4">
              <button
                type="button"
                onClick={() => setLoginType(loginType === "email" ? "phone" : "email")}
                className="text-sm text-slate-600 hover:text-orange-600 font-medium transition-colors"
              >
                Login with {loginType === "email" ? "Phone Number" : "Email"} instead
              </button>
            </div>

            <p className="text-center text-sm text-slate-600">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/register")}
                className="font-semibold text-orange-600 hover:text-orange-700 transition-colors"
              >
                Create account
              </button>
            </p>
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-xs text-slate-500">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
