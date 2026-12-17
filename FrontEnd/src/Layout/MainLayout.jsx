import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const MainLayout = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const authItems =
    currentPath === "/signin"
      ? [{ path: "/signup", label: "Sign Up" }]
      : currentPath === "/signup"
        ? [{ path: "/signin", label: "Sign In" }]
        : [
            { path: "/signin", label: "Sign In" },
            { path: "/signup", label: "Sign Up" } 
          ];

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <nav className="w-full fixed top-0 left-0 z-20 shadow-lg border-b-2 border-green-900 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0">
              <Link to="/" className="font-bold text-2xl text-white">Home</Link>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-center space-x-4">
                {authItems.map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="bg-green-500 hover:bg-green-600 transition-all duration-300 text-white rounded-lg px-4 py-2 font-semibold shadow-sm hover:shadow-md"
                    aria-current={currentPath === item.path ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="md:hidden">
              <button
                type="button"
                className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-green-600 focus:outline-none"
                onClick={toggleMenu}
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-gray-800" id="mobile-menu">
            <div className="px-4 pt-4 pb-3 space-y-2">
              {authItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="bg-green-500 hover:bg-green-600 transition-colors text-white block rounded-lg px-4 py-2 font-semibold"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content Area */}
      <div className="flex-grow p-8 mt-16 flex flex-col bg-gray-100">
        <main className="flex-grow bg-white rounded p-6 shadow-sm">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
