import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, ArrowLeftRight, MessageSquare, Shirt, PlusCircle, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { handleAvatarError } from '../utils/imageFallback';

const BottomDock = () => {
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const currentPath = location.pathname;

  const isActive = (path) => {
    if (path === '/listings' && (currentPath === '/listings' || currentPath === '/')) return true;
    return currentPath.startsWith(path);
  };

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-auto">
      <nav 
        aria-label="Quick Navigation"
        className="flex items-center gap-2 sm:gap-4 px-3 sm:px-4 py-2 bg-[#0d0d14]/90 backdrop-blur-2xl border border-white/15 rounded-full shadow-[0_12px_45px_rgba(0,0,0,0.85)] ring-1 ring-white/5 transition-all duration-300"
      >
        {/* Explore / Radar */}
        <Link
          to="/listings"
          title="The Swap Grid"
          className={`relative p-2.5 rounded-full transition-all duration-300 flex items-center justify-center ${
            isActive('/listings')
              ? 'bg-[#c8ff00] text-[#08080d] shadow-[0_0_20px_rgba(200,255,0,0.4)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Compass size={20} strokeWidth={isActive('/listings') ? 2.5 : 2} />
        </Link>

        {/* Swaps Exchange */}
        <Link
          to={isAuthenticated ? "/dashboard" : "/login"}
          title="Active Swaps"
          className={`relative p-2.5 rounded-full transition-all duration-300 flex items-center justify-center ${
            currentPath.includes('/swaps') || (currentPath === '/dashboard' && !location.search.includes('listings'))
              ? 'bg-[#c8ff00] text-[#08080d] shadow-[0_0_20px_rgba(200,255,0,0.4)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <ArrowLeftRight size={19} />
        </Link>

        {/* Chat / Messages - view all chats if already in a chat, otherwise resume last chat or list */}
        <Link
          to={
            isAuthenticated
              ? currentPath.startsWith('/chat/')
                ? '/chat'
                : (localStorage.getItem('last_chat_id') ? `/chat/${localStorage.getItem('last_chat_id')}` : '/chat')
              : '/login'
          }
          title="Negotiations"
          className={`relative p-2.5 rounded-full transition-all duration-300 flex items-center justify-center ${
            currentPath.startsWith('/chat')
              ? 'bg-[#c8ff00] text-[#08080d] shadow-[0_0_20px_rgba(200,255,0,0.4)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <MessageSquare size={19} />
          {/* Notification dot */}
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#c8ff00] ring-2 ring-[#0d0d14]" />
        </Link>

        {/* Digital Wardrobe */}
        <Link
          to={isAuthenticated ? "/dashboard" : "/login"}
          title="My Wardrobe"
          className={`relative p-2.5 rounded-full transition-all duration-300 flex items-center justify-center ${
            currentPath === '/dashboard' && location.search.includes('listings')
              ? 'bg-[#c8ff00] text-[#08080d] shadow-[0_0_20px_rgba(200,255,0,0.4)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Shirt size={19} />
        </Link>

        {/* Create / Add Listing */}
        <Link
          to={isAuthenticated ? "/listings/create" : "/login"}
          title="List an Item"
          className={`relative p-2.5 rounded-full transition-all duration-300 flex items-center justify-center ${
            currentPath === '/listings/create'
              ? 'bg-[#c8ff00] text-[#08080d] shadow-[0_0_20px_rgba(200,255,0,0.4)]'
              : 'text-zinc-400 hover:text-[#c8ff00] hover:bg-white/5'
          }`}
        >
          <PlusCircle size={20} />
        </Link>

        {/* Profile */}
        <Link
          to={isAuthenticated ? `/profile/${user?._id}` : "/login"}
          title={isAuthenticated ? user?.name : "Sign In"}
          className={`relative p-2.5 rounded-full transition-all duration-300 flex items-center justify-center ${
            currentPath.startsWith('/profile')
              ? 'bg-[#c8ff00] text-[#08080d] shadow-[0_0_20px_rgba(200,255,0,0.4)]'
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
        >
          {isAuthenticated && user?.profileImage ? (
            <img 
              src={user.profileImage} 
              alt={user.name} 
              className="w-5 h-5 rounded-full object-cover ring-1 ring-white/20"
              onError={(e) => handleAvatarError(e)}
            />
          ) : (
            <User size={19} />
          )}
        </Link>
      </nav>
    </div>
  );
};

export default BottomDock;
