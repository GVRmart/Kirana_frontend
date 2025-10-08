// components/Sidebar.js
import {
  LineChart,
  Package,
  Users,
  ShoppingCart,
  Settings,
  Mail,
  Home,
  LogOut,User
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const location = useLocation();

  const navItems = [
    {
      name: "Dashboard",
      icon: <LineChart size={20} />,
      path: "/admin",
    },
    {
      name: "Add Products",
      icon: <Package size={20} />,
      path: "/addproduct",
    },
    // {name :"Home",icon:<Home size={20}/>,path:"/"},
    { name: "Products", icon: <Users size={20} />, path: "/viewproduct" },
    { name: "Orders", icon: <ShoppingCart size={20} />, path: "/orders" },
    { name: "Emails", icon: <Mail size={20} />, path: "/email" },
    { name: "Updates", icon: <Home size={20} />, path: "/adminupdate" },
    { name: "Enquires", icon: <Home size={20} />, path: "/corporate" },
    {name :"Settings", icon:<Settings size={20}/>,path:"/emailprovider"},
    { name: "Profile", icon: <User size={20} />, path: "/profile" },
  ];

  return (
    <div className="fixed w-64 h-full bg-gradient-to-b from-orange-600 to-orange-800 text-white p-6 ">
      <nav className="space-y-4">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex items-center space-x-3 p-2 rounded-lg transition 
              ${
                location.pathname === item.path
                  ? "bg-orange-700"
                  : "hover:bg-orange-700"
              }`}
          >
            {item.icon}
            <span>{item.name}</span>
          </Link>
        ))}

        {/* Logout button */}
        <button
          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-red-700 text-red-200 w-full mt-8"
          onClick={() => {
            localStorage.removeItem("token");
            window.location.href = "/login";
          }}
        >
          <LogOut size={20} /> 
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );
};

export default Sidebar;
