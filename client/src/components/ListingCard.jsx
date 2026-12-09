import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Zap } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { handleImageError, handleAvatarError, FALLBACK_IMAGE } from '../utils/imageFallback';

const ListingCard = ({ listing }) => {
  const isSwapped = listing.status === 'SWAPPED';

  // Format condition badge like "Mint 9.5/10"
  const getConditionBadge = (cond) => {
    switch (cond?.toLowerCase()) {
      case 'new':
        return 'Mint 10/10';
      case 'like new':
        return 'Mint 9.5/10';
      case 'good':
        return 'Good 8.5/10';
      case 'fair':
        return 'Worn 7.0/10';
      default:
        return cond || 'Mint 9.0/10';
    }
  };

  const imageUrl = listing.images?.[0]?.url || listing.images?.[0] || 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80';
  const ownerName = listing.owner?.name || listing.user?.name || 'Swapper';
  const ownerAvatar = listing.owner?.profileImage || listing.user?.profileImage;
  const locationText = listing.city
    ? `${listing.city}${listing.state ? `, ${listing.state}` : (listing.country ? `, ${listing.country}` : '')}`
    : (listing.country || 'India');

  return (
    <Link
      to={`/listings/${listing._id}`}
      className={`group relative bg-[#111118] border border-white/10 hover:border-white/25 rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.7)] hover:-translate-y-1 ${
        isSwapped ? 'opacity-60 grayscale' : ''
      }`}
    >
      {/* Top Badges & Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#181822]">
        <img
          src={imageUrl}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
          onError={(e) => handleImageError(e)}
        />

        {/* Gradient dark scrim for contrast at top and bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111118] via-transparent to-black/40 pointer-events-none" />

        {/* Top Badges (From Screenshot 2 & 3) */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
          {/* Condition Badge */}
          <span className="bg-[#0e0e14]/80 backdrop-blur-md border border-[#c8ff00]/40 text-[#c8ff00] text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-full shadow-sm">
            {getConditionBadge(listing.condition)}
          </span>

          {/* Valuation Badge in Indian Rupees (INR ₹) */}
          <span className="bg-[#0e0e14]/80 backdrop-blur-md border border-white/15 text-[#c8ff00] text-xs font-mono font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
            <Zap size={11} fill="#c8ff00" className="text-[#c8ff00]" />
            {formatCurrency(listing.estimatedValue || 300)}
          </span>
        </div>

        {isSwapped && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs">
            <span className="bg-red-500/90 text-white font-mono text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-red-400">
              SWAPPED
            </span>
          </div>
        )}
      </div>

      {/* Card Info Section */}
      <div className="p-4 flex-grow flex flex-col justify-between bg-[#111118]">
        <div>
          {/* Brand */}
          <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
            {listing.brand || 'VINTAGE // ARCHIVE'}
          </p>

          {/* Title */}
          <h3 className="font-semibold text-white text-base leading-snug line-clamp-1 group-hover:text-[#c8ff00] transition-colors">
            {listing.title}
          </h3>
        </div>

        {/* User, Proximity and Size Row */}
        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {ownerAvatar ? (
              <img
                src={ownerAvatar}
                alt={ownerName}
                className="w-5 h-5 rounded-full object-cover ring-1 ring-white/10 flex-shrink-0"
                onError={(e) => handleAvatarError(e)}
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-[#1e1e2c] text-zinc-400 flex items-center justify-center text-[10px] font-mono flex-shrink-0">
                {ownerName[0]?.toUpperCase() || 'S'}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-zinc-300 font-medium truncate text-[11px]">{ownerName}</p>
              <div className="flex items-center text-zinc-500 text-[10px] font-mono truncate">
                <MapPin size={10} className="mr-0.5 text-[#a78bfa] flex-shrink-0" />
                <span className="truncate">{locationText}</span>
              </div>
            </div>
          </div>

          {/* Size Pill */}
          <span className="ml-2 flex-shrink-0 bg-[#1a1a24] border border-white/10 text-zinc-300 text-[11px] font-mono px-2 py-0.5 rounded-md">
            {listing.size || 'M'}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ListingCard;
