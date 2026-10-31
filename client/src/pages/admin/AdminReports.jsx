import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, CheckCircle, XCircle, Eye, Loader2, X } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';

const STATUS_OPTIONS = ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED'];

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeReport, setActiveReport] = useState(null);
  const [adminNote, setAdminNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchReports = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (statusFilter) params.append('status', statusFilter);
      const res = await axios.get(`/api/admin/reports?${params}`);
      setReports(res.data.data.reports || []);
      setPagination(res.data.data.pagination || { page: 1, pages: 1 });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReports(); }, [statusFilter]);

  const updateReport = async (id, status) => {
    setUpdating(true);
    try {
      await axios.patch(`/api/admin/reports/${id}`, { status, adminNote });
      setActiveReport(null);
      setAdminNote('');
      fetchReports(pagination.page);
    } catch (err) { alert('Failed to update report'); }
    finally { setUpdating(false); }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'OPEN': return 'bg-red-500/10 text-red-400 border-red-500/30';
      case 'UNDER_REVIEW': return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'RESOLVED': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'REJECTED': return 'bg-zinc-800 text-zinc-400 border-zinc-700';
      default: return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  return (
    <div className="space-y-6 font-mono">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-['Syne',sans-serif] text-2xl font-bold text-white flex items-center gap-2">
            <AlertTriangle className="text-amber-400" size={20} /> Reports &amp; Grid Disputes
          </h1>
          <p className="text-zinc-400 text-xs mt-0.5">Audit user misconduct and trade grievances</p>
        </div>
        <select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)} 
          className="input-field w-48 text-xs cursor-pointer"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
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
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Type</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Reporter</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Reason</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-3.5 font-semibold uppercase tracking-wider">Date</th>
                  <th className="text-right px-6 py-3.5 font-semibold uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {reports.map(r => (
                  <tr key={r._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-zinc-300">{r.type}</td>
                    <td className="px-6 py-4 text-zinc-400">{r.reporter?.name || '—'}</td>
                    <td className="px-6 py-4 text-zinc-400 max-w-xs truncate">{r.reason}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusStyle(r.status)}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-500">{formatDate(r.createdAt)}</td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => { setActiveReport(r); setAdminNote(r.adminNote || ''); }}
                        className="btn-secondary text-xs font-mono py-1 px-3"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
                {reports.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-zinc-500">
                      No disputes or misconduct flags logged.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {activeReport && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#101018] border border-white/15 rounded-3xl max-w-lg w-full p-6 shadow-[0_25px_60px_rgba(0,0,0,0.9)] animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <h3 className="font-['Syne',sans-serif] text-lg font-bold text-white">Dispute Telemetry Detail</h3>
              <button 
                onClick={() => setActiveReport(null)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div>
                <span className="text-zinc-500 uppercase tracking-wider block mb-1">Reason</span>
                <p className="text-white bg-[#151522] p-3 rounded-xl border border-white/5 font-sans leading-relaxed">
                  {activeReport.reason}
                </p>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 uppercase tracking-wider">Admin Resolution Notes</label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Record moderation notes..."
                  className="input-field resize-none text-xs"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-4 border-t border-white/10">
                <button
                  onClick={() => updateReport(activeReport._id, 'REJECTED')}
                  disabled={updating}
                  className="btn-secondary text-xs py-2 px-4"
                >
                  Reject Claim
                </button>
                <button
                  onClick={() => updateReport(activeReport._id, 'UNDER_REVIEW')}
                  disabled={updating}
                  className="btn-secondary text-xs py-2 px-4 border-amber-500/30 text-amber-400"
                >
                  Under Review
                </button>
                <button
                  onClick={() => updateReport(activeReport._id, 'RESOLVED')}
                  disabled={updating}
                  className="btn-primary text-xs font-bold py-2 px-5"
                >
                  {updating ? <Loader2 size={13} className="animate-spin mr-1 inline" /> : null}
                  Resolve Dispute
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReports;
