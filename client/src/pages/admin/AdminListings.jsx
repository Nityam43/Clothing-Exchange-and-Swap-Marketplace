import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Trash2, Loader2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatCurrency';
import { handleImageError } from '../../utils/imageFallback';

const AdminListings = () => {
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchListings = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      const res = await axios.get(`/api/admin/listings?${params}`);
      setListings(res.data.data.listings || []);
      setPagination(res.data.data.pagination || { page: 1, pages: 1 });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchListings(); }, [statusFilter]);

  const handleSearch = (e) => { e.preventDefault(); fetchListings(1); };

  const removeListing = async (id) => {
    if (!window.confirm('Terminate this piece from the Aether grid?')) return;
    setActionLoading(id);
    try {
      await axios.delete(`/api/admin/listings/${id}`);
      fetchListings(pagination.page);
    } catch (err) { alert('Failed to remove listing'); }
    finally { setActionLoading(null); }
  };

  return (
    <div className="space-y-6 font-mono">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-['Syne',sans-serif] text-2xl font-bold text-white">Grid Pieces Matrix</h1>
          <p className="text-zinc-400 text-xs mt-0.5">Manage published items across all regional nodes</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)} 
            className="input-field w-40 text-xs cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="PENDING_SWAP">Pending Swap</option>
            <option value="SWAPPED">Swapped</option>
            <option value="REMOVED">Removed</option>
          </select>
          <form onSubmit={handleSearch} className="relative flex-grow sm:w-64">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input 
              type="text" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              placeholder="Search pieces..." 
              className="input-field pl-10 text-xs" 
            />
          </form>
        </div>
      </div>

      <div className="bg-[#0e0e16] rounded-3xl border border-white/10 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center p-12 text-[#c8ff00]">
            <Loader2 className="animate-spin" size={32} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#12121e] border-b border-white/10 text-zinc-400">
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Piece</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Custodian</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Category</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Valuation</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Status</th>
                  <th className="text-right px-6 py-3.5 font-semibold uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {listings.map(l => (
                  <tr key={l._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={l.images?.[0]?.url || 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=100'} 
                          alt="" 
                          className="w-10 h-10 rounded-xl object-cover border border-white/10" 
                          onError={(e) => handleImageError(e)}
                        />
                        <span className="font-semibold text-white truncate max-w-[200px]">{l.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-400">{l.owner?.name || '—'}</td>
                    <td className="px-6 py-4 text-zinc-400">{l.category}</td>
                    <td className="px-6 py-4 font-bold text-[#c8ff00]">{formatCurrency(l.estimatedValue)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        l.status === 'AVAILABLE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                        l.status === 'SWAPPED' ? 'bg-[#c8ff00]/10 text-[#c8ff00] border border-[#c8ff00]/30' :
                        'bg-zinc-800 text-zinc-400 border border-zinc-700'
                      }`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          to={`/listings/${l._id}`} 
                          target="_blank" 
                          className="p-1.5 rounded-lg border border-white/10 hover:border-white/25 text-zinc-400 hover:text-white"
                        >
                          <ExternalLink size={13} />
                        </Link>
                        <button
                          onClick={() => removeListing(l._id)}
                          disabled={actionLoading === l._id}
                          className="p-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10"
                        >
                          {actionLoading === l._id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminListings;
