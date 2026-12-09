import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, Zap, User, LogOut, LayoutDashboard, Shield, ChevronDown, Calculator, MessageSquare } from 'lucide-react';
import NotificationBell from './NotificationBell';
import { formatCurrency } from '../utils/formatCurrency';
import { handleAvatarError } from '../utils/imageFallback';

const Navbar = () => {
  const { isAuthenticated, logout, user, currentLocation, isDetectingLocation, refreshLocation } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const displayLocation = user?.city
    ? `${user.city}${user.state ? ` · ${user.state}` : ''}`
    : (currentLocation?.formatted || 'India · Subcontinent Grid');
  // Compute user wardrobe valuation dynamically in INR (₹)
  const userSVP = user ? formatCurrency(user.wardrobeValue ?? 0) : formatCurrency(0);

  return (
    <nav className="sticky top-0 z-40 bg-[#08080d]/85 backdrop-blur-xl border-b border-white/10 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-[#c8ff00] text-[#08080d] flex items-center justify-center font-black shadow-[0_0_15px_rgba(200,255,0,0.3)] group-hover:shadow-[0_0_22px_rgba(200,255,0,0.6)] group-hover:scale-105 transition-all">
                <Zap size={18} fill="#08080d" strokeWidth={0} />
              </div>
              <span className="font-mono font-black tracking-wider text-white text-base sm:text-lg flex items-center">
                AETHER<span className="text-zinc-600 font-normal mx-0.5">//</span><span className="text-white">SWAP</span>
              </span>
            </Link>
          </div>
          
          {/* Center / Right utilities */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Location Indicator Chip (Auto-detects live IP/Node telemetry) */}
            <button
              type="button"
              onClick={refreshLocation}
              title="Click to refresh current node telemetry"
              className="hidden md:flex items-center gap-2 bg-[#12121a] hover:bg-[#181824] hover:border-[#c8ff00]/40 border border-white/10 px-3.5 py-1.5 rounded-full text-xs font-mono text-zinc-300 transition-all cursor-pointer group"
            >
              <MapPin size={13} className={`text-[#a78bfa] group-hover:text-[#c8ff00] transition-colors ${isDetectingLocation ? 'animate-bounce' : ''}`} />
              <span className="truncate max-w-[180px]">{displayLocation}</span>
              {isDetectingLocation && <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00] animate-ping" />}
            </button>

            {/* Valuation Points Indicator (INR ₹) */}
            <Link 
              to={isAuthenticated ? "/dashboard" : "/login"}
              className="flex items-center gap-1.5 bg-[#12121a] hover:bg-[#181824] border border-white/10 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold text-[#c8ff00] transition-colors shadow-[0_0_12px_rgba(200,255,0,0.08)]"
              title="Digital Wardrobe Valuation (INR ₹)"
            >
              <Zap size={13} fill="#c8ff00" className="text-[#c8ff00]" />
              <span>{userSVP}</span>
            </Link>

            {/* Swap Value Calculator Shortcut */}
            <Link 
              to="/calculator"
              className="hidden sm:flex items-center gap-1.5 bg-[#12121a] hover:bg-[#181824] hover:border-[#c8ff00]/40 border border-white/10 px-3 py-1.5 rounded-full text-xs font-mono text-zinc-300 hover:text-white transition-all"
              title="Swap Value Points Calculator"
            >
              <Calculator size={13} className="text-[#c8ff00]" />
              <span className="hidden md:inline">Calculator</span>
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <NotificationBell />

                {/* User Menu */}
                <div className="relative">
                  <button 
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-1.5 p-1 rounded-full hover:ring-2 hover:ring-[#c8ff00]/40 transition-all focus:outline-none"
                    aria-label="User navigation"
                  >
                    {user?.profileImage ? (
                      <img 
                        src={user.profileImage} 
                        alt="Profile" 
                        className="h-8 w-8 rounded-full object-cover ring-1 ring-white/20"
                        onError={(e) => handleAvatarError(e)}
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-[#1c1c28] border border-white/10 flex items-center justify-center text-[#c8ff00]">
                        <User size={15} />
                      </div>
                    )}
                    <ChevronDown size={14} className="text-zinc-500 hidden sm:block" />
                  </button>

                  {dropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                      <div className="absolute right-0 mt-2 w-52 bg-[#111118]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_45px_rgba(0,0,0,0.8)] z-50 overflow-hidden py-1.5 text-xs font-mono">
                        <div className="px-4 py-2 border-b border-white/10">
                          <p className="text-zinc-200 font-sans font-semibold text-sm truncate">{user?.name}</p>
                          <p className="text-zinc-500 text-[11px] truncate">{user?.email}</p>
                        </div>

                        <Link 
                          to={`/profile/${user._id}`} 
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <User size={14} /> Profile & Fits
                        </Link>

                        <Link 
                          to="/dashboard" 
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <LayoutDashboard size={14} /> Control Grid
                        </Link>

                        <Link 
                          to={localStorage.getItem('last_chat_id') ? `/chat/${localStorage.getItem('last_chat_id')}` : "/chat"} 
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <MessageSquare size={14} className="text-[#c8ff00]" /> Negotiation Chat
                        </Link>

                        <Link 
                          to="/calculator" 
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <Calculator size={14} className="text-[#a78bfa]" /> SVP Calculator
                        </Link>

                        {user?.role === 'ADMIN' && (
                          <Link 
                            to="/admin" 
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-[#c8ff00] hover:bg-[#c8ff00]/10 transition-colors border-t border-white/10"
                          >
                            <Shield size={14} /> Admin Node
                          </Link>
                        )}

                        <button 
                          onClick={handleLogout} 
                          className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-red-400 hover:bg-red-500/10 transition-colors border-t border-white/10"
                        >
                          <LogOut size={14} /> Terminate Session
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-1">
                <Link 
                  to="/login" 
                  className="text-xs font-mono text-zinc-300 hover:text-white px-3 py-1.5 rounded-full hover:bg-white/5 transition-colors"
                >
                  LOGIN
                </Link>
                <Link 
                  to="/register" 
                  className="bg-[#c8ff00] hover:bg-[#d8ff33] text-[#08080d] text-xs font-mono font-bold px-3.5 py-1.5 rounded-full transition-all duration-200 shadow-[0_0_15px_rgba(200,255,0,0.25)] hover:shadow-[0_0_20px_rgba(200,255,0,0.45)]"
                >
                  JOIN GRID
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
