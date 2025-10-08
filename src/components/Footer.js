import React from "react";
import { FaFacebookF, FaTwitter, FaInstagram, FaWhatsapp } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-blue-900 text-gray-300 py-6 position-fixed">
      <div className="container mx-auto px-6 lg:px-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="flex flex-col items-center lg:items-start">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg">
              🛒
            </div>
            <div>
              <h3 className="text-white font-bold text-xl">KiranaKart</h3>
              <p className="text-blue-300 text-sm">Your Local Grocery Store</p>
            </div>
          </div>
          <p className="text-sm text-center lg:text-left">
            Fresh groceries delivered to your doorstep. Quality products at affordable prices.
          </p>
        </div>

        <div className="hidden md:block">
          <h4 className="text-white font-semibold text-md mb-3">🛍️ Categories</h4>
          <ul className="space-y-1 text-sm">
            <li className="hover:text-blue-400 cursor-pointer">🌾 Rice & Grains</li>
            <li className="hover:text-blue-400 cursor-pointer">🫘 Pulses & Dals</li>
            <li className="hover:text-blue-400 cursor-pointer">🌶️ Spices & Masalas</li>
            <li className="hover:text-blue-400 cursor-pointer">🛢️ Oils & Ghee</li>
            <li className="hover:text-blue-400 cursor-pointer">🧴 Personal Care</li>
          </ul>
        </div>

        <div className="hidden md:block">
          <h4 className="text-white font-semibold text-md mb-3">📋 Quick Links</h4>
          <ul className="space-y-1 text-sm">
            <li className="hover:text-blue-400 cursor-pointer">About Us</li>
            <li className="hover:text-blue-400 cursor-pointer">Bulk Orders</li>
            <li className="hover:text-blue-400 cursor-pointer">Daily Deals</li>
            <li className="hover:text-blue-400 cursor-pointer">Store Locator</li>
          </ul>
        </div>

        <div className="hidden md:block">
          <h4 className="text-white font-semibold text-md mb-3">🛡️ Support</h4>
          <ul className="space-y-1 text-sm">
            <li className="hover:text-blue-400 cursor-pointer">Help Center</li>
            <li className="hover:text-blue-400 cursor-pointer">Return Policy</li>
            <li className="hover:text-blue-400 cursor-pointer">Contact Us</li>
            <li className="hover:text-blue-400 cursor-pointer">FAQs</li>
          </ul>
        </div>
      </div>

      {/* Contact Info Section */}
      <div className="border-t border-blue-700 mt-6 pt-4">
        <div className="container mx-auto px-6 lg:px-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center md:text-left">
            <div>
              <h5 className="text-white font-medium mb-2">📞 Customer Care</h5>
              <p className="text-sm">8179-854-556 (Toll Free)</p>
              <p className="text-sm">gvrmart9@gmail.com</p>
            </div>
            <div>
              <h5 className="text-white font-medium mb-2">⏰ Delivery Hours</h5>
              <p className="text-sm">Mon-Sun: 6:00 AM - 11:00 PM</p>
              <p className="text-sm">Express delivery in 30 mins</p>
            </div>
            <div>
              <h5 className="text-white font-medium mb-2">📍 Service Areas</h5>
              <p className="text-sm">Konaseema • Sakhinatipallipalem</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-blue-700 mt-4 pt-3 flex flex-col items-center space-y-3">
        <p className="text-xs">© 2024 KiranaKart | All Rights Reserved</p>
        <div className="flex space-x-4">
          <FaFacebookF className="text-lg hover:text-blue-400 cursor-pointer transition-all" />
          <FaTwitter className="text-lg hover:text-blue-400 cursor-pointer transition-all" />
          <FaInstagram className="text-lg hover:text-blue-400 cursor-pointer transition-all" />
          <FaWhatsapp className="text-lg hover:text-green-400 cursor-pointer transition-all" />
        </div>
        <div className="flex space-x-4 text-xs">
          <span className="hover:text-blue-400 cursor-pointer">Privacy Policy</span>
          <span className="text-blue-600">|</span>
          <span className="hover:text-blue-400 cursor-pointer">Terms & Conditions</span>
          <span className="text-blue-600">|</span>
          <span className="hover:text-blue-400 cursor-pointer">Refund Policy</span>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center">
        <p className="text-gray-400 text-xs mb-2">🔒 Secure Payments</p>
        <div className="flex space-x-3 mb-3">
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRB6YnQoM78NCEw3f--iWcGhpQFjBxfo9k6fw&s"
            alt="Visa"
            className="w-12 h-7 object-cover rounded"
          />
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Mastercard_2019_logo.svg/1200px-Mastercard_2019_logo.svg.png"
            alt="MasterCard"
            className="w-12 h-7 object-cover rounded"
          />
          <img
            src="https://static.businessworld.in/American-Express-Color_20241008185737_original_image_48.webp"
            alt="Amex"
            className="w-12 h-7 object-cover rounded"
          />
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSg4MYyLYM7pbec94UuMZKSUY9GxNrRL4_HlQ&s"
            alt="RuPay"
            className="w-12 h-7 object-cover rounded"
          />
        </div>
        <div className="flex space-x-3">
          <img
            src="https://logos-world.net/wp-content/uploads/2020/04/PhonePe-Logo.png"
            alt="PhonePe"
            className="w-12 h-7 object-cover rounded"
          />
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/1200px-UPI-Logo-vector.svg.png"
            alt="UPI"
            className="w-12 h-7 object-cover rounded"
          />
          <img
            src="https://1000logos.net/wp-content/uploads/2021/03/Paytm_Logo.jpg"
            alt="Paytm"
            className="w-12 h-7 object-cover rounded"
          />
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqZ8ZX8pGjpALSgQR-3L3QO7SeWJL2nv3tKw&s"
            alt="Google Pay"
            className="w-12 h-7 object-cover rounded"
          />
        </div>
      </div>
    </footer>
  );
};

export default Footer;