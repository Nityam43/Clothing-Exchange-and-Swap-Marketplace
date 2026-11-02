import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, Clock, Check, X, Ban, Zap } from 'lucide-react';
import { timeAgo } from '../utils/formatDate';
import { formatCurrency } from '../utils/formatCurrency';
import { handleImageError } from '../utils/imageFallback';

const statusConfig = {
  PENDING: { color: 'bg-amber-500/10 text-amber-400 border-amber-500/30', icon: Clock, label: 'Pending Proposal' },
  NEGOTIATING: { color: 'bg-sky-500/10 text-sky-400 border-sky-500/30', icon: ArrowLeftRight, label: 'Negotiating' },
  ACCEPTED: { color: 'bg-[#c8ff00]/10 text-[#c8ff00] border-[#c8ff00]/40', icon: Check, label: 'Accepted Agreement' },
  COMPLETED: { color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', icon: Check, label: 'Swap Completed' },
  REJECTED: { color: 'bg-red-500/10 text-red-400 border-red-500/30', icon: X, label: 'Rejected' },
  CANCELLED: { color: 'bg-zinc-800 text-zinc-400 border-zinc-700', icon: Ban, label: 'Cancelled' },
};

const SwapCard = ({ swap, currentUserId }) => {
  const config = statusConfig[swap.status] || statusConfig.PENDING;
  const StatusIcon = config.icon;
  const isRequester = (swap.requester?._id || swap.requester)?.toString() === currentUserId?.toString();

  const offeredTitle = swap.offeredItem?.title || 'Archive Fit';
  const requestedTitle = swap.requestedItem?.title || 'Target Fit';
  const offeredImg = swap.offeredItem?.images?.[0]?.url || 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=300';
  const requestedImg = swap.requestedItem?.images?.[0]?.url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=300';

  return (
    <Link
      to={`/swaps/${swap._id}`}
      className="block bg-[#111118] rounded-2xl border border-white/10 hover:border-white/25 hover:shadow-[0_12px_35px_rgba(0,0,0,0.7)] hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
    >
      <div className="flex items-center p-3 sm:p-4 gap-3 sm:gap-4">
        {/* Visual Pair Showcase */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div className="w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden bg-[#181824] border border-white/10">
            <img
              src={offeredImg}
              alt={offeredTitle}
              className="w-full h-full object-cover"
              onError={(e) => handleImageError(e)}
            />
          </div>

          <div className="w-7 h-7 rounded-full bg-[#181824] border border-white/15 flex items-center justify-center text-[#c8ff00]">
            <ArrowLeftRight size={13} />
          </div>

          <div className="w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden bg-[#181824] border border-white/10">
            <img
              src={requestedImg}
              alt={requestedTitle}
              className="w-full h-full object-cover"
              onError={(e) => handleImageError(e)}
            />
          </div>
        </div>

        {/* Details & Status */}
        <div className="flex-grow min-w-0 flex flex-col justify-between py-1">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${config.color}`}>
              <StatusIcon size={10} /> {config.label}
            </span>
            <span className="text-[10px] font-mono text-zinc-500">{timeAgo(swap.createdAt)}</span>
          </div>

          <h4 className="text-sm font-semibold text-white truncate">
            {isRequester ? requestedTitle : offeredTitle}
          </h4>

          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mt-1">
            <span className="truncate">
              {isRequester ? `You offered: ${offeredTitle}` : `Proposed by: ${swap.requester?.name || 'Swapper'}`}
            </span>
            <span className="text-[#c8ff00] font-semibold flex items-center gap-0.5 flex-shrink-0 ml-2">
              <Zap size={11} fill="#c8ff00" />
              {swap.offeredValue ? formatCurrency(swap.offeredValue) : (swap.offeredItem?.estimatedValue ? formatCurrency(swap.offeredItem.estimatedValue) : 'Value Match')}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default SwapCard;
