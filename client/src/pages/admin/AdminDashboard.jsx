import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, ShoppingBag, ArrowRightLeft, AlertTriangle, TrendingUp, CheckCircle, BarChart3, Loader2 } from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axios.get('/api/admin/dashboard');
        setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-20 text-[#c8ff00]">
        <Loader2 className="animate-spin" size={40} />
      </div>
    );
  }

  if (!data) return <div className="text-center p-20 text-red-400 font-mono text-xs">Failed to load admin telemetry</div>;

  const { stats, categoryStats, swapStats, dailyListings } = data;

  const statCards = [
    { title: 'Total Swapper Nodes', value: stats.totalUsers, icon: Users, color: 'text-[#c8ff00]', bg: 'bg-[#c8ff00]/10 border-[#c8ff00]/30' },
    { title: 'Active Telemetry', value: stats.activeUsers, icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
    { title: 'Total Grid Pieces', value: stats.totalListings, icon: ShoppingBag, color: 'text-sky-400', bg: 'bg-sky-500/10 border-sky-500/30' },
    { title: 'Available For Barter', value: stats.availableListings, icon: ShoppingBag, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/30' },
    { title: 'Total Proposals', value: stats.totalSwaps, icon: ArrowRightLeft, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
    { title: 'Completed Swaps', value: stats.completedSwaps, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
    { title: 'Conversion Rate', value: `${stats.conversionRate}%`, icon: TrendingUp, color: 'text-[#c8ff00]', bg: 'bg-[#c8ff00]/10 border-[#c8ff00]/30' },
    { title: 'Flagged Disputes', value: stats.pendingReports, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
  ];

  return (
    <div className="space-y-8 font-mono">
      <div>
        <h1 className="font-['Syne',sans-serif] text-2xl font-bold text-white">Network Telemetry Overview</h1>
        <p className="text-zinc-400 text-xs mt-1">Platform analytics & circulation metrics</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-[#0e0e16] rounded-2xl border border-white/10 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2.5 rounded-xl border ${card.bg} ${card.color}`}>
                  <Icon size={16} />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">{card.value}</p>
              <p className="text-[11px] text-zinc-400 mt-1 uppercase tracking-wider">{card.title}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <div className="bg-[#0e0e16] rounded-3xl border border-white/10 p-6 shadow-sm">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2 text-sm">
            <BarChart3 size={16} className="text-[#c8ff00]" /> Category Distribution
          </h3>
          <div className="space-y-3">
            {categoryStats.map((cat) => {
              const maxCount = Math.max(...categoryStats.map(c => c.count)) || 1;
              return (
                <div key={cat._id} className="flex items-center gap-3 text-xs">
                  <span className="text-zinc-400 w-28 flex-shrink-0 truncate">{cat._id}</span>
                  <div className="flex-grow bg-[#151522] rounded-full h-2 overflow-hidden border border-white/5">
                    <div className="bg-[#c8ff00] h-full rounded-full transition-all" style={{ width: `${(cat.count / maxCount) * 100}%` }} />
                  </div>
                  <span className="font-bold text-white w-8 text-right">{cat.count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Swap Status Breakdown */}
        <div className="bg-[#0e0e16] rounded-3xl border border-white/10 p-6 shadow-sm">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2 text-sm">
            <ArrowRightLeft size={16} className="text-[#c8ff00]" /> Swap Status Breakdown
          </h3>
          <div className="space-y-3">
            {swapStats.map((ss) => (
              <div key={ss._id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 text-xs">
                <span className="text-zinc-300">{ss._id}</span>
                <span className="font-bold text-[#c8ff00] bg-[#151522] border border-white/10 px-3 py-0.5 rounded-full">{ss.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Listings */}
      <div className="bg-[#0e0e16] rounded-3xl border border-white/10 p-6 shadow-sm">
        <h3 className="font-bold text-white mb-4 text-sm">Listings Ingest Velocity (Last 7 Days)</h3>
        <div className="flex items-end gap-2 h-32 pt-4">
          {dailyListings.map((day) => {
            const max = Math.max(...dailyListings.map(d => d.count)) || 1;
            return (
              <div key={day._id} className="flex-1 flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-bold text-[#c8ff00]">{day.count}</span>
                <div className="w-full bg-[#c8ff00]/30 hover:bg-[#c8ff00] rounded-t-md transition-all border border-[#c8ff00]/40" style={{ height: `${Math.max(12, (day.count / max) * 100)}%` }} />
                <span className="text-[10px] text-zinc-500">{day._id.slice(5)}</span>
              </div>
            );
          })}
          {dailyListings.length === 0 && <p className="text-xs text-zinc-500 w-full text-center py-8">No ingest records</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
