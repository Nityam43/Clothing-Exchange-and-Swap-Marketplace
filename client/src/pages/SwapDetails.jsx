import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ArrowRightLeft, Check, X, Ban, MessageSquare, ShieldAlert, Loader2, Zap, Scale, ChevronRight } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { handleImageError } from '../utils/imageFallback';

const SwapDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [swap, setSwap] = useState(null);
  const [fairness, setFairness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchSwap();
  }, [id]);

  const fetchSwap = async () => {
    try {
      const res = await axios.get(`/api/swaps/${id}`);
      setSwap(res.data.data.swap);
      setFairness(res.data.data.fairness);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action) => {
    setActionLoading(true);
    try {
      await axios.patch(`/api/swaps/${id}/${action}`);
      await fetchSwap();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} swap`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#08080d] text-[#c8ff00]">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">Loading Barter Telemetry...</p>
      </div>
    );
  }

  if (!swap) {
    return (
      <div className="min-h-[60vh] bg-[#08080d] flex items-center justify-center p-6 text-center">
        <div className="bg-[#111118] border border-white/10 rounded-3xl p-8 max-w-md">
          <p className="text-zinc-300 font-mono text-sm mb-4">Barter proposal not found in grid telemetry.</p>
          <Link to="/dashboard" className="btn-secondary text-xs font-mono">
            Return to Control Grid
          </Link>
        </div>
      </div>
    );
  }

  const isRequester = user?._id === swap.requester?._id;
  const isReceiver = user?._id === swap.receiver?._id;

  const getStatusBadge = (status) => {
    switch(status) {
      case 'PENDING': 
        return { color: 'bg-amber-500/10 text-amber-400 border-amber-500/30', label: 'Proposal Pending' };
      case 'NEGOTIATING': 
        return { color: 'bg-sky-500/10 text-sky-400 border-sky-500/30', label: 'Active Negotiation' };
      case 'ACCEPTED': 
        return { color: 'bg-[#c8ff00]/15 text-[#c8ff00] border-[#c8ff00]/40', label: 'Agreement Accepted' };
      case 'COMPLETED': 
        return { color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', label: 'Cycle Completed' };
      case 'REJECTED': 
      case 'CANCELLED': 
        return { color: 'bg-red-500/10 text-red-400 border-red-500/30', label: status };
      default: 
        return { color: 'bg-zinc-800 text-zinc-400 border-zinc-700', label: status };
    }
  };

  const statusBadge = getStatusBadge(swap.status);

  return (
    <div className="bg-[#08080d] text-white min-h-screen py-8 pb-32 bg-cyber-grid">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Telemetry Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-zinc-500 mb-2">
              <Link to="/dashboard" className="hover:text-zinc-300">CONTROL GRID</Link>
              <ChevronRight size={12} />
              <span className="text-[#c8ff00]">BARTER TELEMETRY</span>
            </div>
            <h1 className="font-['Syne',sans-serif] font-bold text-3xl text-white flex items-center gap-3">
              <ArrowRightLeft className="text-[#c8ff00]" size={26} />
              Exchange Proposal
            </h1>
            <p className="text-zinc-400 font-mono text-xs mt-1">
              Initialized on {new Date(swap.createdAt).toLocaleDateString()} · Protocol ID: {swap._id.slice(-8).toUpperCase()}
            </p>
          </div>

          <span className={`px-4 py-2 rounded-full text-xs font-mono font-bold uppercase tracking-wider border ${statusBadge.color}`}>
            ● {statusBadge.label}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Comparison Area */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Visual Comparison Matrix */}
            <div className="bg-[#0e0e16] rounded-3xl border border-white/10 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
                
                {/* Offered Item (Requester) */}
                <div className="p-6 relative flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider">
                        {isRequester ? 'YOUR OFFER' : `${swap.requester?.name?.toUpperCase()}'S OFFER`}
                      </span>
                      <span className="bg-[#141420] text-zinc-300 border border-white/10 text-[10px] font-mono px-2 py-0.5 rounded-md">
                        {swap.offeredItem?.size || 'M'}
                      </span>
                    </div>
                    
                    <div className="aspect-[4/5] bg-[#141420] rounded-2xl mb-4 overflow-hidden border border-white/10 relative">
                      <img 
                        src={swap.offeredItem?.images?.[0]?.url || 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400'} 
                        alt="" 
                        className="w-full h-full object-cover" 
                        onError={(e) => handleImageError(e)}
                      />
                      <div className="absolute top-2.5 right-2.5 bg-black/75 backdrop-blur-md text-[#c8ff00] font-mono font-bold text-xs px-2.5 py-0.5 rounded-full border border-white/10 flex items-center gap-1">
                        <Zap size={11} fill="#c8ff00" />
                        {formatCurrency(swap.offeredValue)}
                      </div>
                    </div>

                    <h3 className="font-bold text-base text-white mb-1 line-clamp-1">{swap.offeredItem?.title}</h3>
                    <p className="text-zinc-500 font-mono text-xs">{swap.offeredItem?.brand || 'VINTAGE'}</p>
                  </div>
                  
                  <div className="flex items-center gap-2.5 pt-4 mt-4 border-t border-white/5">
                    <div className="w-7 h-7 rounded-full bg-[#1c1c28] border border-white/10 flex items-center justify-center text-[#c8ff00] font-mono text-xs">
                      {swap.requester?.name?.[0] || 'R'}
                    </div>
                    <span className="text-xs font-mono text-zinc-300 truncate">{swap.requester?.name}</span>
                  </div>
                </div>

                {/* Requested Item (Receiver) */}
                <div className="p-6 relative flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider">
                        {isReceiver ? 'YOUR PIECE' : `${swap.receiver?.name?.toUpperCase()}'S PIECE`}
                      </span>
                      <span className="bg-[#141420] text-zinc-300 border border-white/10 text-[10px] font-mono px-2 py-0.5 rounded-md">
                        {swap.requestedItem?.size || 'M'}
                      </span>
                    </div>
                    
                    <div className="aspect-[4/5] bg-[#141420] rounded-2xl mb-4 overflow-hidden border border-white/10 relative">
                      <img 
                        src={swap.requestedItem?.images?.[0]?.url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400'} 
                        alt="" 
                        className="w-full h-full object-cover" 
                        onError={(e) => handleImageError(e)}
                      />
                      <div className="absolute top-2.5 right-2.5 bg-black/75 backdrop-blur-md text-[#c8ff00] font-mono font-bold text-xs px-2.5 py-0.5 rounded-full border border-white/10 flex items-center gap-1">
                        <Zap size={11} fill="#c8ff00" />
                        {formatCurrency(swap.requestedValue)}
                      </div>
                    </div>

                    <h3 className="font-bold text-base text-white mb-1 line-clamp-1">{swap.requestedItem?.title}</h3>
                    <p className="text-zinc-500 font-mono text-xs">{swap.requestedItem?.brand || 'VINTAGE'}</p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-4 mt-4 border-t border-white/5">
                    <div className="w-7 h-7 rounded-full bg-[#1c1c28] border border-white/10 flex items-center justify-center text-[#c8ff00] font-mono text-xs">
                      {swap.receiver?.name?.[0] || 'R'}
                    </div>
                    <span className="text-xs font-mono text-zinc-300 truncate">{swap.receiver?.name}</span>
                  </div>
                </div>

              </div>

              {/* Fairness Indicator Bar */}
              <div className="bg-[#141420] border-t border-white/10 p-4 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2 text-zinc-300">
                  <Scale size={15} className="text-[#c8ff00]" />
                  <span>Fairness Parity: <strong className="text-white">{fairness?.label || 'Equitable Match'}</strong></span>
                </div>
                <div className="text-[#c8ff00] font-bold">
                  {fairness?.percentage || 0}% Value Variance
                </div>
              </div>
            </div>

            {/* Action Controller */}
            <div className="bg-[#0e0e16] rounded-3xl border border-white/10 p-6 shadow-sm">
              <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400 mb-4">Barter Actions</h3>
              <div className="flex flex-wrap gap-3">
                
                {isReceiver && (swap.status === 'PENDING' || swap.status === 'NEGOTIATING') && (
                  <>
                    <button 
                      onClick={() => handleAction('accept')} 
                      disabled={actionLoading} 
                      className="btn-primary text-xs font-mono py-2.5 px-6"
                    >
                      <Check size={15} /> Confirm &amp; Accept Barter
                    </button>
                    <button 
                      onClick={() => handleAction('reject')} 
                      disabled={actionLoading} 
                      className="btn-destructive text-xs font-mono py-2.5 px-5"
                    >
                      <X size={15} /> Decline Proposal
                    </button>
                  </>
                )}
                
                {(swap.status === 'PENDING' || swap.status === 'NEGOTIATING' || swap.status === 'ACCEPTED') && (
                  <button 
                    onClick={() => handleAction('cancel')} 
                    disabled={actionLoading} 
                    className="btn-secondary text-xs font-mono py-2.5 px-5"
                  >
                    <Ban size={15} /> Abort Agreement
                  </button>
                )}

                {swap.status === 'ACCEPTED' && (
                  <button 
                    onClick={() => handleAction('complete')} 
                    disabled={actionLoading} 
                    className="btn-primary text-xs font-mono py-2.5 px-6"
                  >
                    <Check size={15} /> Confirm Physical Exchange Completed
                  </button>
                )}
                
                {['PENDING', 'NEGOTIATING', 'ACCEPTED'].includes(swap.status) && (
                  <Link 
                    to={`/chat/${swap._id}`} 
                    className="btn-secondary text-xs font-mono py-2.5 px-5 sm:ml-auto flex items-center gap-2 border-[#c8ff00]/40 text-[#c8ff00] hover:bg-[#c8ff00]/10"
                  >
                    <MessageSquare size={15} /> Open Negotiation Terminal
                  </Link>
                )}
              </div>
            </div>

          </div>

          {/* Right Sidebar: Signal Message & Telemetry Rules */}
          <div className="space-y-6">
            <div className="bg-[#0e0e16] rounded-3xl border border-white/10 p-6">
              <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400 mb-3">Transmission Message</h3>
              <div className="bg-[#141420] p-4 rounded-2xl text-zinc-300 text-xs italic border border-white/5 leading-relaxed font-sans">
                "{swap.message || 'No custom transmission message provided.'}"
              </div>
            </div>

            <div className="bg-[#0e0e16] rounded-3xl border border-white/10 p-6">
              <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400 mb-4">Grid Protocol Guidelines</h3>
              <ul className="text-xs font-mono text-zinc-400 space-y-3">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00] mt-1.5 flex-shrink-0" />
                  <span>Accepting this barter automatically invalidates all other concurrent proposals for these two pieces.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00] mt-1.5 flex-shrink-0" />
                  <span>Verify piece conditions via the encrypted negotiation terminal before dispatching courier.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00] mt-1.5 flex-shrink-0" />
                  <span>Zero rupees exchange protocol. No monetary surcharges allowed.</span>
                </li>
              </ul>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default SwapDetails;
