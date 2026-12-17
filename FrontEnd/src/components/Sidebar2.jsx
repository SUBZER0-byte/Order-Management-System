import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  ShoppingCart,
  Truck,
  Package,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Search
} from "lucide-react";
import Useravatar from "../assets/user-avatar.jpg";

const Sidebar2 = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);

  const menuItems = [
    { name: "User Dashboard", icon: <Home size={18} />, path: "/user/userdashboard" },
    { name: "Orders", icon: <ShoppingCart size={18} />, path: "/user/orders" },
    { name: "Order Tracking", icon: <Truck size={18} />, path: "/user/OrderTracking" },
    { name: "Payments", icon: <Package size={18} />, path: "/user/payments" },
    { name: "Settings", icon: <Settings size={18} />, path: "/user/settings" },
  ];

  return (
    <div className="relative flex">
      {/* Sidebar Container */}
      <div
        className={`h-screen bg-[#0F172A] text-white flex flex-col justify-between transition-all duration-300 ease-in-out ${
          collapsed ? "w-20" : "w-64"
        } fixed`}
      >
        {/* Top Section */}
        <div className="overflow-y-auto flex-1">
          {/* User Header */}
          {!collapsed && (
            <div className="px-6 py-4 border-b border-gray-700 sticky top-0 bg-[#0F172A] z-10">
              <div className="font-semibold text-sm">⚙️ Welcome User, Jhuren</div>
            </div>
          )}

          {/* Search Bar */}
          {!collapsed && (
            <div className="px-4 py-4 sticky top-16 bg-[#0F172A] z-10">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search"
                  className="pl-9 pr-3 py-2 rounded bg-[#1E293B] text-sm w-full text-white focus:outline-none focus:ring-1 focus:ring-gray-500"
                />
              </div>
            </div>
          )}

          {/* Menu Items */}
          <nav className="mt-2 space-y-1 px-3 pb-4">
            {menuItems.map((item) => (
              <div 
                key={item.name}
                className="relative"
                onMouseEnter={() => setHoveredItem(item.name)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <NavLink
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 ${
                      isActive
                        ? "bg-[#1E293B] text-white font-medium"
                        : "text-gray-400 hover:bg-[#1E293B] hover:text-white"
                    } ${collapsed ? "justify-center" : ""}`
                  }
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {!collapsed && (
                    <span className="truncate text-sm flex-1">{item.name}</span>
                  )}
                </NavLink>
                
                {/* Tooltip for collapsed state */}
                {collapsed && hoveredItem === item.name && (
                  <div className="absolute left-full ml-2 px-3 py-2 bg-[#1E293B] text-white text-sm rounded-md shadow-lg z-20 whitespace-nowrap">
                    {item.name}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>

        {/* User Footer */}
        <div className="px-4 py-4 border-t border-gray-700 sticky bottom-0 bg-[#0F172A]">
          {!collapsed ? (
            <div className="flex items-center gap-3">
              <img
                src={Useravatar}
                alt="User Avatar"
                className="w-8 h-8 rounded-full"
              />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">Jhuren</div>
              </div>
              <button className="p-1 rounded-full hover:bg-[#1E293B]">
                <LogOut size={18} className="text-gray-400 hover:text-white" />
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <img
                src={Useravatar}
                alt="User Avatar"
                className="w-8 h-8 rounded-full"
              />
            </div>
          )}
        </div>
      </div>

      {/* Collapse Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className={`absolute top-1/2 -right-3 transform -translate-y-1/2 bg-[#0F172A] text-gray-400 hover:text-white p-1 rounded-full border border-gray-700 hover:bg-[#1E293B] z-10 transition-all duration-300 ${
          collapsed ? "" : "rotate-0"
        }`}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>

      {/* Spacer for content */}
      <div className={`flex-1 ${collapsed ? "ml-20" : "ml-64"}`}></div>
    </div>
  );
};

export default Sidebar2;