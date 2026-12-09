import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, ArrowRightLeft, Clock, Inbox, Plus, Zap, Loader2 } from 'lucide-react';
import ListingCard from '../components/ListingCard';
import SwapCard from '../components/SwapCard';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/formatCurrency';

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [historyFilter, setHistoryFilter] = useState('ALL');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [listingsRes, swapsRes] = await Promise.all([
        axios.get(`/api/users/me/listings`),
        axios.get(`/api/users/me/swaps`)
      ]);
      
      const listings = listingsRes.data.data.listings || [];
      const swaps = swapsRes.data.data.swaps || [];
      const currentUid = user?._id?.toString();

      setData({
        listings,
        incomingSwaps: swaps.filter(s => {
          const recId = (s.receiver?._id || s.receiver)?.toString();
          return recId === currentUid && ['PENDING', 'NEGOTIATING'].includes(s.status);
        }),
        sentSwaps: swaps.filter(s => {
          const reqId = (s.requester?._id || s.requester)?.toString();
          return reqId === currentUid && ['PENDING', 'NEGOTIATING'].includes(s.status);
        }),
        historySwaps: swaps.filter(s => ['ACCEPTED', 'COMPLETED', 'REJECTED', 'CANCELLED'].includes(s.status))
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#08080d] text-[#c8ff00]">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">Syncing Wardrobe Control Node...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#08080d] text-white min-h-screen py-10 pb-32 bg-cyber-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#c8ff00]">
              <span className="w-2 h-2 rounded-full bg-[#c8ff00] animate-pulse"></span>
              NODE TELEMETRY // {user?.city?.toUpperCase() || 'GRID'}
            </div>
            <h1 className="font-['Syne',sans-serif] font-bold text-3xl sm:text-4xl text-white tracking-tight">
              Control Grid & Wardrobe
            </h1>
            <p className="text-zinc-400 font-mono text-xs sm:text-sm mt-1">
              Manage your digitized pieces, active swap proposals, and cycle history.
            </p>
          </div>

          <Link 
            to="/listings/create" 
            className="btn-primary text-xs font-mono font-bold px-6 py-3 rounded-full flex items-center justify-center gap-2 self-start md:self-auto"
          >
            <Plus size={16} />
            <span>Initialize New Piece</span>
          </Link>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-[#111118] p-1.5 rounded-2xl border border-white/10 flex overflow-x-auto mb-8 no-scrollbar gap-1 font-mono text-xs">
          {[
            { id: 'overview', label: 'Overview', icon: Package },
            { id: 'listings', label: 'Wardrobe Fits', icon: Package, count: data.listings.length },
            { id: 'incoming', label: 'Incoming Signal', icon: Inbox, count: data.incomingSwaps.length },
            { id: 'sent', label: 'Transmitted Swaps', icon: ArrowRightLeft, count: data.sentSwaps.length },
            { id: 'history', label: 'Cycle History', icon: Clock }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex-shrink-0 ${
                activeTab === tab.id 
                  ? 'bg-[#c8ff00] text-black font-bold shadow-[0_0_15px_rgba(200,255,0,0.25)]' 
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon size={15} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                  activeTab === tab.id ? 'bg-black text-[#c8ff00]' : 'bg-[#181824] text-zinc-400'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Telemetry Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#111118] p-5 rounded-2xl border border-white/10 relative overflow-hidden">
                  <div className="w-10 h-10 bg-[#c8ff00]/10 border border-[#c8ff00]/30 rounded-xl flex items-center justify-center text-[#c8ff00] mb-4">
                    <Package size={20} />
                  </div>
                  <h3 className="font-mono text-3xl font-bold text-white">{data.listings.length}</h3>
                  <p className="text-xs font-mono text-zinc-400 mt-1 uppercase tracking-wider">Wardrobe Fits</p>
                </div>

                <div className="bg-[#111118] p-5 rounded-2xl border border-white/10 relative overflow-hidden">
                  <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-center text-amber-400 mb-4">
                    <Inbox size={20} />
                  </div>
                  <h3 className="font-mono text-3xl font-bold text-white">{data.incomingSwaps.length}</h3>
                  <p className="text-xs font-mono text-zinc-400 mt-1 uppercase tracking-wider">Incoming Signals</p>
                </div>

                <div className="bg-[#111118] p-5 rounded-2xl border border-white/10 relative overflow-hidden">
                  <div className="w-10 h-10 bg-sky-500/10 border border-sky-500/30 rounded-xl flex items-center justify-center text-sky-400 mb-4">
                    <ArrowRightLeft size={20} />
                  </div>
                  <h3 className="font-mono text-3xl font-bold text-white">{data.sentSwaps.length}</h3>
                  <p className="text-xs font-mono text-zinc-400 mt-1 uppercase tracking-wider">Transmitted Proposals</p>
                </div>

                <div className="bg-[#111118] p-5 rounded-2xl border border-white/10 relative overflow-hidden">
                  <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400 mb-4">
                    <Zap size={20} />
                  </div>
                  <h3 className="font-mono text-3xl font-bold text-white">
                    {data.historySwaps.filter(s => s.status === 'COMPLETED').length}
                  </h3>
                  <p className="text-xs font-mono text-zinc-400 mt-1 uppercase tracking-wider">Completed Cycles</p>
                </div>
              </div>

              {/* Recent Pending Swaps Preview */}
              {data.incomingSwaps.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[#c8ff00] mb-3">Action Required: Inbound Proposals</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.incomingSwaps.slice(0, 4).map(swap => (
                      <SwapCard key={swap._id} swap={swap} currentUserId={user._id} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MY LISTINGS TAB */}
          {activeTab === 'listings' && (
            <div>
              {data.listings.length === 0 ? (
                <div className="bg-[#111118] rounded-3xl border border-white/10 p-12 text-center max-w-lg mx-auto">
                  <Package className="mx-auto h-12 w-12 text-zinc-600 mb-4" />
                  <h3 className="font-['Syne',sans-serif] text-lg font-bold text-white mb-2">Wardrobe Empty</h3>
                  <p className="text-xs font-sans text-zinc-400 mb-6">Upload photos of dormant clothes to receive Swap Value Points (SVP).</p>
                  <Link to="/listings/create" className="btn-primary text-xs font-mono">Initialize Piece</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {data.listings.map(listing => <ListingCard key={listing._id} listing={listing} />)}
                </div>
              )}
            </div>
          )}

          {/* INCOMING REQUESTS TAB */}
          {activeTab === 'incoming' && (
            <div>
              {data.incomingSwaps.length === 0 ? (
                <div className="bg-[#111118] rounded-3xl border border-white/10 p-12 text-center max-w-lg mx-auto">
                  <Inbox className="mx-auto h-12 w-12 text-zinc-600 mb-4" />
                  <h3 className="font-['Syne',sans-serif] text-lg font-bold text-white mb-2">No Inbound Proposals</h3>
                  <p className="text-xs font-sans text-zinc-400">When community swappers propose an exchange for your pieces, it signals here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.incomingSwaps.map(swap => <SwapCard key={swap._id} swap={swap} currentUserId={user._id} />)}
                </div>
              )}
            </div>
          )}

          {/* SENT REQUESTS TAB */}
          {activeTab === 'sent' && (
            <div>
              {data.sentSwaps.length === 0 ? (
                <div className="bg-[#111118] rounded-3xl border border-white/10 p-12 text-center max-w-lg mx-auto">
                  <ArrowRightLeft className="mx-auto h-12 w-12 text-zinc-600 mb-4" />
                  <h3 className="font-['Syne',sans-serif] text-lg font-bold text-white mb-2">No Outbound Proposals</h3>
                  <p className="text-xs font-sans text-zinc-400 mb-6">Browse the Aether grid to discover pieces and propose fair trades.</p>
                  <Link to="/listings" className="btn-secondary text-xs font-mono">Scan The Swap Grid</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.sentSwaps.map(swap => <SwapCard key={swap._id} swap={swap} currentUserId={user._id} />)}
                </div>
              )}
            </div>
          )}

          {/* HISTORY TAB */}
          {activeTab === 'history' && (() => {
            const filteredHistory = data.historySwaps.filter(swap => {
              if (historyFilter === 'COMPLETED') return swap.status === 'COMPLETED';
              if (historyFilter === 'ACCEPTED') return swap.status === 'ACCEPTED';
              if (historyFilter === 'TERMINATED') return swap.status === 'REJECTED' || swap.status === 'CANCELLED';
              return true;
            });

            const completedCount = data.historySwaps.filter(s => s.status === 'COMPLETED').length;
            const completedVolume = data.historySwaps
              .filter(s => s.status === 'COMPLETED')
              .reduce((acc, s) => acc + (s.offeredValue || 0) + (s.requestedValue || 0), 0);

            return (
              <div className="space-y-6">
                {/* History Sub-filter & Metrics Bar */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#111118]/80 backdrop-blur-xl p-4 rounded-2xl border border-white/10">
                  <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                    {[
                      { id: 'ALL', label: 'All Archived' },
                      { id: 'COMPLETED', label: 'Completed Cycles' },
                      { id: 'ACCEPTED', label: 'Accepted Agreements' },
                      { id: 'TERMINATED', label: 'Terminated / Rejected' }
                    ].map(f => (
                      <button
                        key={f.id}
                        onClick={() => setHistoryFilter(f.id)}
                        className={`px-3 py-1.5 rounded-xl border transition-all ${
                          historyFilter === f.id
                            ? 'bg-[#c8ff00] text-black font-bold border-[#c8ff00] shadow-[0_0_12px_rgba(200,255,0,0.25)]'
                            : 'bg-[#161622] text-zinc-400 border-white/5 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="text-xs font-mono text-zinc-400 flex items-center gap-3">
                    <span>Completed: <strong className="text-white">{completedCount}</strong></span>
                    <span className="text-zinc-600">|</span>
                    <span>Value Circulated: <strong className="text-[#c8ff00]">{formatCurrency(completedVolume)}</strong></span>
                  </div>
                </div>

                {filteredHistory.length === 0 ? (
                  <div className="bg-[#111118] rounded-3xl border border-white/10 p-12 text-center max-w-lg mx-auto">
                    <Clock className="mx-auto h-12 w-12 text-zinc-600 mb-4" />
                    <h3 className="font-['Syne',sans-serif] text-lg font-bold text-white mb-2">No Matching Records</h3>
                    <p className="text-xs font-sans text-zinc-400">No swap transactions match this lifecycle filter.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredHistory.map(swap => <SwapCard key={swap._id} swap={swap} currentUserId={user._id} />)}
                  </div>
                )}
              </div>
            );
          })()}

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
