import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import AdminAvatar from '../assets/user-avatar.jpg';
import {
  LayoutDashboard,
  Users,
  Package,
  Truck,
  Tags,
  ShoppingCart,
  PieChart,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [admin, setAdmin] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const adminData = localStorage.getItem('admin');
      if (adminData) {
        setAdmin(JSON.parse(adminData));
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error('Error parsing admin data:', error);
      localStorage.removeItem('admin');
      navigate('/');
    }
  }, [navigate]);

  const handleLogout = () => {
    const confirmed = window.confirm('Do you want to log out?');
    if (confirmed) {
      localStorage.removeItem('admin');
      navigate('/');
    }
  };

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/admin/dashboard' },
    { name: 'Users', icon: <Users size={18} />, path: '/admin/users' },
    { name: 'Products', icon: <Package size={18} />, path: '/admin/products' },
    { name: 'Pricing', icon: <Tags size={18} />, path: '/admin/pricing' },
    { name: 'Orders', icon: <ShoppingCart size={18} />, path: '/admin/orders' },
    { name: 'Tracking', icon: <Truck size={18} />, path: '/admin/tracking' },
    { name: 'Analytics', icon: <PieChart size={18} />, path: '/admin/analytics' },
    { name: 'Settings', icon: <Settings size={18} />, path: '/admin/settings' },
  ];

  if (!admin) {
    return <div className="min-h-screen flex justify-center items-center bg-slate-100">Loading...</div>;
  }

  return (
    <div className="min-h-screen flex font-[Inter]">
      {/* Sidebar */}
      <div
        className={`h-screen bg-[#0F172A] text-white flex flex-col justify-between transition-all duration-300 ease-in-out ${
          collapsed ? 'w-20' : 'w-64'
        } fixed z-10`}
      >
        {/* Top Section */}
        <div className="flex-1 overflow-y-auto">
          {!collapsed && (
            <div className="px-6 py-6 border-b border-gray-700 bg-[#1E293B] shadow-sm">
              <div className="flex flex-col items-center gap-2">
                <img
                  src={AdminAvatar}
                  alt="Admin Avatar"
                  className="w-12 h-12 rounded-full object-cover border-2 border-green-500"
                />
                <div className="text-center">
                  <p className="text-base text-gray-300 leading-tight">Welcome back,</p>
                  <h1 className="text-xl font-bold text-white">Admin</h1>
                </div>
              </div>
            </div>
          )}

          {/* Menu Items */}
          <nav className="mt-4 space-y-1 px-3 pb-4">
            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                end
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 ${
                    isActive
                      ? 'bg-green-600 text-white font-medium'
                      : 'text-gray-400 hover:bg-[#1E293B] hover:text-white'
                  } ${collapsed ? 'justify-center' : ''}`
                }
              >
                <span className="flex-shrink-0">{item.icon}</span>
                {!collapsed && (
                  <span className="truncate text-sm flex-1">{item.name}</span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer and Collapse Button */}
        <div className={`px-4 py-4 border-t border-gray-700 flex ${collapsed ? 'flex-col items-center gap-3' : 'items-center justify-between'}`}>
          <button
            onClick={handleLogout}
            className={`transition ${collapsed
              ? 'cursor-pointer text-gray-400 hover:text-white p-2 rounded-full hover:bg-[#1E293B]'
              : 'flex items-center gap-2 text-sm px-3 py-2 rounded-md text-white bg-green-600 hover:bg-green-700'
            }`}
            aria-label="Log out"
          >
            <LogOut size={18} />
            {!collapsed && <span>Log Out</span>}
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="cursor-pointer text-gray-400 hover:text-white p-2 rounded-full hover:bg-[#1E293B] transition border border-gray-600"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-grow p-8 bg-slate-100 ${collapsed ? 'ml-20' : 'ml-64'} transition-all duration-300`}>
        <main className="bg-white rounded-md shadow p-6 min-h-[80vh]">
          <Outlet />
        </main>
        <footer className="mt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Order Management System — All Rights Reserved
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;