import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { MapPin, Tag, ShieldCheck, ArrowRightLeft, Loader2, Sparkles, TrendingUp, Zap, ChevronRight, X, Calculator } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { computeFairness } from '../utils/calculator';
import { handleImageError, handleAvatarError } from '../utils/imageFallback';

const ListingDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Swap Proposal State
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [myAvailableListings, setMyAvailableListings] = useState([]);
  const [selectedListing, setSelectedListing] = useState(null);
  const [swapMessage, setSwapMessage] = useState('');
  const [proposing, setProposing] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await axios.get(`/api/listings/${id}`);
        setListing(res.data.data.listing);
      } catch (err) {
        setError('Unable to resolve piece telemetry from the grid.');
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  useEffect(() => {
    if (!listing || listing.status !== 'AVAILABLE') return;
    axios.get(`/api/listings/${id}/suggestions`)
      .then(res => setSuggestions(res.data.data.matches || []))
      .catch(() => {});
  }, [listing, id]);

  const fetchMyListingsForSwap = async () => {
    try {
      const res = await axios.get('/api/listings/my');
      setMyAvailableListings(res.data.data.listings.filter(l => l.status === 'AVAILABLE'));
    } catch (error) {
      console.error('Error fetching my listings', error);
    }
  };

  const openSwapModal = () => {
    if (!isAuthenticated) return navigate('/login');
    setShowSwapModal(true);
    fetchMyListingsForSwap();
  };

  const handleProposeSwap = async () => {
    if (!selectedListing) return;
    setProposing(true);
    try {
      await axios.post('/api/swaps', {
        offeredItemId: selectedListing,
        requestedItemId: listing._id,
        message: swapMessage
      });
      setShowSwapModal(false);
      navigate(`/dashboard`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to propose swap');
    } finally {
      setProposing(false);
    }
  };

  const getConditionBadge = (cond) => {
    switch (cond?.toLowerCase()) {
      case 'new': return 'Mint 10/10';
      case 'like new': return 'Mint 9.5/10';
      case 'good': return 'Good 8.5/10';
      case 'fair': return 'Worn 7.0/10';
      default: return cond || 'Mint 9.0/10';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#08080d] text-[#c8ff00]">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">Querying Aether Grid...</p>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-[60vh] bg-[#08080d] flex items-center justify-center p-6 text-center">
        <div className="bg-[#111118] border border-red-500/30 rounded-3xl p-8 max-w-md">
          <p className="text-red-400 font-mono text-sm mb-4">{error}</p>
          <button onClick={() => navigate('/listings')} className="btn-secondary text-xs font-mono">
            Return to Swap Grid
          </button>
        </div>
      </div>
    );
  }

  const isOwner = user?._id === listing.owner._id;

  return (
    <div className="bg-[#08080d] text-white min-h-screen pb-32 bg-cyber-grid pt-6 sm:pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb telemetry */}
        <div className="flex items-center gap-2 font-mono text-xs text-zinc-500 mb-6">
          <Link to="/listings" className="hover:text-zinc-300">SWAP GRID</Link>
          <ChevronRight size={12} />
          <span className="text-zinc-400 uppercase">{listing.category}</span>
          <ChevronRight size={12} />
          <span className="text-[#c8ff00] truncate max-w-[200px]">{listing.title}</span>
        </div>

        {/* Main Piece Container */}
        <div className="bg-[#0e0e16] border border-white/10 rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            
            {/* Left 6 cols: Image Display */}
            <div className="lg:col-span-6 bg-[#141420] p-6 sm:p-10 flex items-center justify-center relative overflow-hidden min-h-[420px] lg:min-h-[560px]">
              <img 
                src={listing.images[0]?.url || 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800'} 
                alt={listing.title} 
                className="max-h-[520px] w-auto max-w-full object-contain rounded-2xl drop-shadow-[0_15px_35px_rgba(0,0,0,0.9)]"
                onError={(e) => handleImageError(e)}
              />

              {/* Status Pill on image */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="bg-[#0a0a10]/80 backdrop-blur-md border border-[#c8ff00]/40 text-[#c8ff00] font-mono text-xs px-3 py-1 rounded-full">
                  {getConditionBadge(listing.condition)}
                </span>
                <span className={`font-mono text-xs px-3 py-1 rounded-full border ${
                  listing.status === 'AVAILABLE' 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                    : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`}>
                  ● {listing.status}
                </span>
              </div>
            </div>

            {/* Right 6 cols: Details & Negotiation Controls */}
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between">
              <div>
                
                {/* Brand & Category */}
                <div className="flex items-center justify-between mb-3">
                  <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">
                    {listing.brand || 'ARCHIVE PIECE'}
                  </p>
                  <span className="font-mono text-xs text-zinc-500 uppercase">
                    NODE // {listing.city || 'INDIA'}{listing.country && listing.country !== 'India' ? ` · ${listing.country.toUpperCase()}` : ''}
                  </span>
                </div>

                {/* Title */}
                <h1 className="font-['Syne',sans-serif] font-bold text-2xl sm:text-4xl text-white mb-4 leading-tight">
                  {listing.title}
                </h1>

                {/* SVP Valuation Banner with Calculator Link */}
                <div className="flex flex-wrap items-center gap-3 mb-8">
                  <div className="inline-flex items-center gap-2 bg-[#141420] border border-white/10 rounded-2xl px-4 py-2.5 shadow-sm">
                    <div className="w-8 h-8 rounded-xl bg-[#c8ff00] text-black flex items-center justify-center font-bold">
                      <Zap size={16} fill="black" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase text-zinc-400">Assigned Swap Value</p>
                      <p className="font-mono text-lg font-bold text-[#c8ff00] leading-none mt-0.5">
                        {formatCurrency(listing.estimatedValue)}
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/calculator"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-[#12121e] hover:bg-[#181826] border border-white/10 text-xs font-mono text-zinc-300 hover:text-white transition-all"
                  >
                    <Calculator size={14} className="text-[#c8ff00]" />
                    <span>Test Swap Parity</span>
                  </Link>
                </div>

                {/* Telemetry Matrix Grid */}
                <div className="grid grid-cols-2 gap-3 mb-8">
                  <div className="bg-[#12121a] border border-white/5 rounded-2xl p-3.5">
                    <p className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider mb-1">BRAND</p>
                    <p className="font-mono text-xs font-semibold text-white truncate flex items-center gap-1.5">
                      <Tag size={12} className="text-[#c8ff00]" /> {listing.brand || 'Unbranded'}
                    </p>
                  </div>

                  <div className="bg-[#12121a] border border-white/5 rounded-2xl p-3.5">
                    <p className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider mb-1">SIZE</p>
                    <p className="font-mono text-xs font-semibold text-white">{listing.size || 'M'}</p>
                  </div>

                  <div className="bg-[#12121a] border border-white/5 rounded-2xl p-3.5">
                    <p className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider mb-1">CONDITION</p>
                    <p className="font-mono text-xs font-semibold text-[#c8ff00]">{listing.condition || 'Good'}</p>
                  </div>

                  <div className="bg-[#12121a] border border-white/5 rounded-2xl p-3.5">
                    <p className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider mb-1">LOCATION RADAR</p>
                    <p className="font-mono text-xs font-semibold text-white truncate flex items-center gap-1.5">
                      <MapPin size={12} className="text-[#a78bfa]" /> {listing.city || 'India'}{listing.country ? ` (${listing.country})` : ''}
                    </p>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-8">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400 mb-2">Item Specifications & Notes</h3>
                  <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-line font-sans bg-[#12121a] border border-white/5 p-4 rounded-2xl">
                    {listing.description || 'No additional specifications provided.'}
                  </p>
                </div>

              </div>

              {/* Owner and Actions */}
              <div className="pt-6 border-t border-white/10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-[#1c1c28] border border-white/15 flex-shrink-0">
                      {listing.owner.profileImage ? (
                        <img 
                          src={listing.owner.profileImage} 
                          alt={listing.owner.name} 
                          className="w-full h-full object-cover" 
                          onError={(e) => handleAvatarError(e)}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#c8ff00] font-mono text-sm font-bold">
                          {listing.owner.name?.charAt(0) || 'U'}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] font-mono text-zinc-500 uppercase">Custodian</p>
                      <p className="font-semibold text-white text-sm">{listing.owner.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[#c8ff00] text-xs font-mono bg-[#c8ff00]/10 border border-[#c8ff00]/30 px-3 py-1 rounded-full">
                    <ShieldCheck size={14} /> Verified Node
                  </div>
                </div>

                {!isOwner && listing.status === 'AVAILABLE' && (
                  <button 
                    onClick={openSwapModal} 
                    className="w-full btn-primary py-4 text-sm font-mono font-bold rounded-2xl shadow-[0_0_30px_rgba(200,255,0,0.3)] hover:shadow-[0_0_40px_rgba(200,255,0,0.5)] flex items-center justify-center gap-2"
                  >
                    <ArrowRightLeft size={18} /> PROPOSE FAIR SWAP
                  </button>
                )}

                {isOwner && (
                  <button 
                    onClick={() => navigate(`/listings/${listing._id}/edit`)} 
                    className="w-full btn-secondary py-3 text-xs font-mono font-bold rounded-2xl"
                  >
                    Edit Piece Telemetry
                  </button>
                )}
              </div>

            </div>

          </div>
        </div>

        {/* Suggested Nearby Swaps Algorithm */}
        {suggestions.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#c8ff00]/10 border border-[#c8ff00]/30 rounded-xl text-[#c8ff00]">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="font-['Syne',sans-serif] font-bold text-xl text-white">Suggested Nearby Swap Matches</h3>
                  <p className="text-zinc-400 font-mono text-xs">Algorithmic parity score by location, SVP value &amp; brand</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {suggestions.map((match) => (
                <Link
                  key={match._id}
                  to={`/listings/${match._id}`}
                  className="bg-[#111118] border border-white/10 hover:border-white/25 rounded-2xl overflow-hidden group transition-all p-3"
                >
                  <div className="aspect-square rounded-xl overflow-hidden bg-[#181822] mb-3 relative">
                    <img
                      src={match.images?.[0]?.url || 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=300'}
                      alt={match.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => handleImageError(e)}
                    />
                    <span className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-[#c8ff00] text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/10">
                      ⚡ {formatCurrency(match.estimatedValue)}
                    </span>
                  </div>

                  <p className="font-semibold text-white text-xs truncate group-hover:text-[#c8ff00]">{match.title}</p>
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 mt-1">
                    <span className="truncate">{match.city || 'India'}</span>
                    <span className="text-[#c8ff00] font-semibold flex items-center gap-0.5">
                      <TrendingUp size={10} /> {match.matchScore}% Match
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Futuristic Swap Proposal Modal */}
      {showSwapModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#101018] border border-white/15 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.9)] w-full max-w-xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#151522]/50">
              <h2 className="font-['Syne',sans-serif] font-bold text-lg text-white flex items-center gap-2">
                <ArrowRightLeft className="text-[#c8ff00]" size={18} /> Propose Barter Agreement
              </h2>
              <button 
                onClick={() => setShowSwapModal(false)} 
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-xs font-mono text-zinc-400 mb-4">
                Select one piece from your digital wardrobe to exchange for <strong className="text-white">"{listing.title}"</strong> ({formatCurrency(listing.estimatedValue)}).
              </p>
              
              {myAvailableListings.length === 0 ? (
                <div className="text-center p-8 bg-[#151520] rounded-2xl border border-white/10">
                  <p className="text-zinc-400 text-xs font-mono mb-4">No available pieces in your wardrobe.</p>
                  <button onClick={() => navigate('/listings/create')} className="btn-primary text-xs font-mono">
                    Initialize a Piece First
                  </button>
                </div>
              ) : (
                <div className="space-y-3 max-h-[35vh] overflow-y-auto pr-1">
                  {myAvailableListings.map((item) => (
                    <div 
                      key={item._id} 
                      onClick={() => setSelectedListing(item._id)}
                      className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                        selectedListing === item._id 
                          ? 'border-[#c8ff00] bg-[#c8ff00]/10 shadow-[0_0_15px_rgba(200,255,0,0.15)]' 
                          : 'border-white/10 bg-[#141420] hover:border-white/20'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-xl bg-[#1c1c28] overflow-hidden flex-shrink-0 border border-white/10">
                        <img 
                          src={item.images[0]?.url} 
                          className="w-full h-full object-cover" 
                          alt="" 
                          onError={(e) => handleImageError(e)}
                        />
                      </div>
                      <div className="flex-grow min-w-0">
                        <h4 className="font-semibold text-white text-xs truncate">{item.title}</h4>
                        <p className="text-[11px] font-mono text-zinc-400 mt-0.5">
                          {item.category} · <span className="text-[#c8ff00] font-semibold">{formatCurrency(item.estimatedValue)}</span>
                        </p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                        selectedListing === item._id ? 'border-[#c8ff00] bg-[#c8ff00]' : 'border-white/20'
                      }`}>
                        {selectedListing === item._id && <div className="w-2 h-2 bg-black rounded-full" />}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedListing && (() => {
                const chosen = myAvailableListings.find(l => l._id === selectedListing);
                const fairness = chosen ? computeFairness(chosen.estimatedValue, listing.estimatedValue) : null;
                return (
                  <div className="mt-4 p-3.5 rounded-2xl bg-[#141420] border border-white/10 flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-300">
                      Trade Parity: <strong className="text-white">{fairness?.label}</strong>
                    </span>
                    <span className="font-bold text-[#c8ff00]">
                      {fairness?.percentage}% Variance
                    </span>
                  </div>
                );
              })()}

              {selectedListing && (
                <div className="mt-4">
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">P2P Note (Optional)</label>
                  <textarea 
                    className="input-field resize-none text-xs" 
                    rows="2" 
                    placeholder="Provide message or condition notes to the swapper..."
                    value={swapMessage}
                    onChange={(e) => setSwapMessage(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="p-4 bg-[#141420] border-t border-white/10 flex justify-end gap-3">
              <button onClick={() => setShowSwapModal(false)} className="btn-secondary text-xs font-mono py-2 px-4">
                Abort
              </button>
              <button 
                onClick={handleProposeSwap} 
                disabled={!selectedListing || proposing} 
                className="btn-primary text-xs font-mono py-2 px-5"
              >
                {proposing ? <Loader2 size={14} className="animate-spin" /> : 'Transmit Proposal'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ListingDetails;
