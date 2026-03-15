import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import LanguageSwitcher from './LanguageSwitcher';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const isActive = (path) => location.pathname === path;

  const getHomeLink = () => {
    if (!user) return '/';
    if (user.role === 'farmer') return '/farmer/dashboard';
    if (user.role === 'retailer') return '/retailer/dashboard';
    return '/consumer/dashboard';
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="sticky top-0 z-[100] bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          
          {/* Left Side: Logo & Main Nav */}
          <div className="flex items-center gap-8">
            <Link to={getHomeLink()} className="flex items-center gap-2 group">
              <div className="w-9 h-9 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-all">
                <i className="fas fa-leaf text-white text-sm"></i>
              </div>
              <span className="text-xl font-black tracking-tighter">
                <span className="text-green-700">Go</span>
                <span className="text-amber-500">Farm</span>
              </span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden lg:flex items-center gap-1 font-bold text-sm">
              {user?.role === 'farmer' && (
                <Link 
                  to="/farmer/retailers" 
                  className={`px-4 py-2 rounded-xl transition-all ${isActive('/farmer/retailers') ? 'bg-green-50 text-green-700' : 'text-gray-500 hover:bg-gray-50 hover:text-green-600'}`}
                >
                  Retailers
                </Link>
              )}
              {user?.role === 'retailer' && (
                <Link 
                  to="/retailer/farmers" 
                  className={`px-4 py-2 rounded-xl transition-all ${isActive('/retailer/farmers') ? 'bg-green-50 text-green-700' : 'text-gray-500 hover:bg-gray-50 hover:text-green-600'}`}
                >
                  Farmers
                </Link>
              )}
            </div>
          </div>

          {/* Center: Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-8 relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <i className="fas fa-search text-gray-400 text-xs group-focus-within:text-green-500 transition-colors"></i>
            </div>
            <input 
              type="text" 
              placeholder="Search crops, products, or farmers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 py-2.5 pl-10 pr-4 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-all shadow-sm"
            />
          </div>

          {/* Right Side: Tools & Profile */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            <div className="h-8 w-[1px] bg-gray-100 mx-1 hidden sm:block"></div>

            {/* Profile Section */}
            <Link to="/profile" className="flex items-center gap-3 p-1.5 pr-4 rounded-2xl bg-gray-50/50 border border-gray-100 hover:bg-white hover:shadow-md transition-all group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <i className="fas fa-user text-white text-xs"></i>
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-0.5">{user?.role || 'User'}</span>
                <span className="text-xs font-black text-gray-800 leading-none notranslate">{user?.name || 'Farmer'}</span>
              </div>
            </Link>

            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-500 hover:text-green-600 transition-colors"
            >
              <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-lg`}></i>
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMenuOpen && (
          <div className="lg:hidden pb-6 pt-2 animate-slide-down border-t border-gray-50">
            <div className="flex flex-col gap-2 font-bold text-sm mb-4">
              {user?.role === 'farmer' && (
                <Link 
                  to="/farmer/retailers" 
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl ${isActive('/farmer/retailers') ? 'bg-green-50 text-green-700' : 'text-gray-600 bg-gray-50/50'}`}
                >
                  <i className="fas fa-store mr-3 w-5 text-center"></i> Retailers
                </Link>
              )}
              {user?.role === 'retailer' && (
                <Link 
                  to="/retailer/farmers" 
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl ${isActive('/retailer/farmers') ? 'bg-green-50 text-green-700' : 'text-gray-600 bg-gray-50/50'}`}
                >
                  <i className="fas fa-tractor mr-3 w-5 text-center"></i> Farmers
                </Link>
              )}
            </div>

            {/* Mobile Search */}
            <div className="relative mb-4 md:hidden">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
              <input 
                type="text" 
                placeholder="Search..."
                className="w-full bg-gray-100 py-3 pl-11 pr-4 rounded-xl text-sm border-none focus:ring-2 focus:ring-green-400"
              />
            </div>

            <div className="flex items-center justify-between px-2">
              <LanguageSwitcher />
              <button 
                onClick={logout}
                className="text-red-500 font-bold text-xs flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
              >
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
