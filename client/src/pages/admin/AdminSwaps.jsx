import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  ArrowLeftRight, 
  Search, 
  CheckCircle, 
  Clock, 
  Ban, 
  Loader2, 
  ExternalLink, 
  Zap, 
  Scale,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';

const STATUS_FILTERS = ['ALL', 'PENDING', 'NEGOTIATING', 'ACCEPTED', 'COMPLETED', 'CANCELLED', 'REJECTED'];

const AdminSwaps = () => {
  const [swaps, setSwaps] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchSwaps = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (statusFilter && statusFilter !== 'ALL') params.append('status', statusFilter);
      const res = await axios.get(`/api/admin/swaps?${params}`);
      setSwaps(res.data.data.swaps || []);
      setPagination(res.data.data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      console.error('Failed to load admin swaps', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSwaps();
  }, [statusFilter]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'NEGOTIATING':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'ACCEPTED':
        return 'bg-[#c8ff00]/15 text-[#c8ff00] border-[#c8ff00]/30';
      case 'COMPLETED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'CANCELLED':
      case 'REJECTED':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  return (
    <div className="space-y-6 font-mono">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-['Syne',sans-serif] text-2xl font-bold text-white flex items-center gap-2">
            <ArrowLeftRight className="text-[#c8ff00]" size={22} />
            Barter Activities &amp; Swaps Monitor
          </h1>
          <p className="text-zinc-400 text-xs mt-0.5">
            Audit bilateral exchanges, contract fulfillments, and active negotiations
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-48 text-xs cursor-pointer"
          >
            <option value="">All Swap Lifecycles</option>
            {STATUS_FILTERS.filter(s => s !== 'ALL').map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button
            onClick={() => fetchSwaps(pagination.page)}
            className="p-2.5 rounded-xl bg-[#141420] border border-white/10 hover:border-white/20 text-zinc-400 hover:text-white transition-colors"
            title="Refresh Swaps"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Swaps Matrix Table */}
      <div className="bg-[#0e0e16]/90 backdrop-blur-2xl rounded-3xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden">
        {loading ? (
          <div className="flex justify-center p-16 text-[#c8ff00]">
            <Loader2 className="animate-spin" size={32} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#12121e] border-b border-white/10 text-zinc-400">
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Protocol ID</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Requester</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Receiver</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Offered Fit</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Requested Fit</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Lifecycle Status</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Created</th>
                  <th className="text-right px-6 py-3.5 font-semibold uppercase tracking-wider">Telemetry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {swaps.map((swap) => (
                  <tr key={swap._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-mono text-[11px] text-[#c8ff00]">
                      #{swap._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-white">{swap.requester?.name || '—'}</p>
                        <p className="text-[10px] text-zinc-500">{swap.requester?.email || ''}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-white">{swap.receiver?.name || '—'}</p>
                        <p className="text-[10px] text-zinc-500">{swap.receiver?.email || ''}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-300 font-medium max-w-[160px] truncate">
                      {swap.offeredItem?.title || 'Archive Item'}
                    </td>
                    <td className="px-6 py-4 text-zinc-300 font-medium max-w-[160px] truncate">
                      {swap.requestedItem?.title || 'Target Item'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(swap.status)}`}>
                        {swap.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-500 text-[11px]">
                      {formatDate(swap.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/swaps/${swap._id}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-white/10 hover:border-white/25 text-zinc-400 hover:text-white transition-colors"
                      >
                        <span>Telemetry</span>
                        <ExternalLink size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}

                {swaps.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-16 text-zinc-500">
                      No active barter proposals match filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSwaps;
