import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  ShoppingCart,
  Package,
  DollarSign,
  Users,
  Box,
  BarChart2,
  Settings,
  Search,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Truck
} from "lucide-react";

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);

  const menuItems = [
    { name: "Dashboard Overview", icon: <Home size={18} />, path: "/admin/admindashboard" },
    { name: "Order Management", icon: <ShoppingCart size={18} />, path: "/admin/ordermanagement" },
    { name: "Payment Management", icon: <Package size={18} />, path: "/admin/payments" },
    { name: "Pricing & Discount Rules", icon: <DollarSign size={18} />, path: "/admin/pricing" },
    { name: "User Management", icon: <Users size={18} />, path: "/admin/users" },
    { name: "Product Management", icon: <Box size={18} />, path: "/admin/products" },
    { name: "Tracking Integration", icon: <Truck size={18} />, path: "/admin/tracking" },
    { name: "Reports & Analytics", icon: <BarChart2 size={18} />, path: "/admin/analytics" },
    { name: "Settings", icon: <Settings size={18} />, path: "/admin/settings" },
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
          {/* Admin Header */}
          {!collapsed && (
            <div className="px-6 py-4 border-b border-gray-700 sticky top-0 bg-[#0F172A] z-10">
              <div className="font-bold text-lg">Admin</div>
            </div>
          )}

          {/* Search Bar */}
          {!collapsed && (
            <div className="px-4 py-4 sticky top-16 bg-[#0F172A] z-10">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search..."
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
              <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-sm font-medium">
                J
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">Jhuren</div>
                <div className="text-xs text-gray-400 truncate">Administrator</div>
              </div>
              <button className="p-1 rounded-full hover:bg-[#1E293B]">
                <LogOut size={18} className="text-gray-400 hover:text-white" />
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-sm font-medium">
                J
              </div>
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

export default Sidebar;