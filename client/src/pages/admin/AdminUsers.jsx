import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, UserCheck, UserX, Loader2 } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (search) params.append('search', search);
      const res = await axios.get(`/api/admin/users?${params}`);
      setUsers(res.data.data.users);
      setPagination(res.data.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(1);
  };

  const toggleUser = async (userId, action) => {
    setActionLoading(userId);
    try {
      await axios.patch(`/api/admin/users/${userId}/${action}`);
      fetchUsers(pagination.page);
    } catch (err) { alert(err.response?.data?.message || 'Action failed'); }
    finally { setActionLoading(null); }
  };

  return (
    <div className="space-y-6 font-mono">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-['Syne',sans-serif] text-2xl font-bold text-white">Node Directory</h1>
          <p className="text-zinc-400 text-xs mt-0.5">Manage swapper accounts and permissions</p>
        </div>
        <form onSubmit={handleSearch} className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input 
            type="text" 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            placeholder="Search swapper nodes..." 
            className="input-field pl-10 text-xs" 
          />
        </form>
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
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Swapper</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Identifier</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Location</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Role</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Created</th>
                  <th className="text-right px-6 py-3.5 font-semibold uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold text-white">{u.name}</td>
                    <td className="px-6 py-4 text-zinc-400">{u.email}</td>
                    <td className="px-6 py-4 text-zinc-400">{u.city ? `${u.city}, ${u.state}` : '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        u.role === 'ADMIN' ? 'bg-[#c8ff00]/15 text-[#c8ff00] border border-[#c8ff00]/30' : 'bg-white/5 text-zinc-300'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        u.isActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'
                      }`}>
                        {u.isActive ? 'ACTIVE' : 'SUSPENDED'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-500">{formatDate(u.createdAt)}</td>
                    <td className="px-6 py-4 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => toggleUser(u._id, u.isActive ? 'suspend' : 'activate')}
                          disabled={actionLoading === u._id}
                          className={`text-xs px-3 py-1 rounded-lg border transition-all ${
                            u.isActive 
                              ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' 
                              : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                          }`}
                        >
                          {actionLoading === u._id ? (
                            <Loader2 size={12} className="animate-spin inline" />
                          ) : u.isActive ? (
                            'Suspend'
                          ) : (
                            'Activate'
                          )}
                        </button>
                      )}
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

export default AdminUsers;
