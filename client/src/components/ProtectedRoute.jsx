import React from 'react';
import { Navigate, Outlet, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, ShoppingBag, AlertTriangle, Shield, Zap, ArrowLeftRight } from 'lucide-react';

export const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
};

export const AdminRoute = () => {
  const { isAdmin, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return null;

  if (!isAdmin) return <Navigate to="/" replace />;

  const tabs = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/listings', label: 'Listings', icon: ShoppingBag },
    { to: '/admin/swaps', label: 'Swaps Monitor', icon: ArrowLeftRight },
    { to: '/admin/reports', label: 'Reports & Disputes', icon: AlertTriangle },
  ];

  return (
    <div className="bg-[#08080d] text-white min-h-screen py-8 pb-32 bg-cyber-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Admin Header & Nav */}
        <div className="bg-[#0e0e16] rounded-3xl border border-white/10 p-5 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#c8ff00] text-black rounded-2xl shadow-[0_0_15px_rgba(200,255,0,0.3)]">
              <Shield size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00] animate-pulse" />
                <h2 className="font-['Syne',sans-serif] font-bold text-white text-base">AETHER//GRID Node Administration</h2>
              </div>
              <p className="text-xs font-mono text-zinc-400 mt-0.5">Platform telemetry operations & node moderation</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.exact ? location.pathname === tab.to : location.pathname.startsWith(tab.to);
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                    isActive
                      ? 'bg-[#c8ff00] text-black font-bold shadow-[0_0_15px_rgba(200,255,0,0.25)]'
                      : 'bg-[#141420] text-zinc-400 hover:text-white hover:bg-white/5 border border-white/5'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <Outlet />
      </div>
    </div>
  );
};
