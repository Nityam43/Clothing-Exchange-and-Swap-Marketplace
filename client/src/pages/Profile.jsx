import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Calendar, ArrowRightLeft, Loader2, Edit3, X, Check, Zap, ShieldCheck } from 'lucide-react';
import ListingCard from '../components/ListingCard';
import { formatDate } from '../utils/formatDate';
import { formatCurrency } from '../utils/formatCurrency';
import { SUBCONTINENT_COUNTRY_NAMES } from '../utils/subcontinent';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser, updateProfile } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', bio: '', city: '', state: '', country: 'India' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`/api/users/${id}`);
        setProfileData(res.data.data);
        setEditForm({
          name: res.data.data.user.name || '',
          bio: res.data.data.user.bio || '',
          city: res.data.data.user.city || '',
          state: res.data.data.user.state || '',
          country: res.data.data.user.country || 'India',
        });
        const listingsRes = await axios.get(`/api/listings?owner=${id}`);
        setListings(listingsRes.data.data.listings || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.put('/api/users/profile', editForm);
      setProfileData((prev) => ({
        ...prev,
        user: { ...prev.user, ...res.data.data.user },
      }));
      if (updateProfile) updateProfile(res.data.data.user);
      setIsEditing(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile telemetry');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#08080d] text-[#c8ff00]">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">Resolving Swapper Profile...</p>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-[60vh] bg-[#08080d] flex items-center justify-center p-6 text-center text-zinc-400 font-mono text-xs">
        Node profile not registered on Aether network.
      </div>
    );
  }

  const { user, stats } = profileData;
  const isOwner = currentUser?._id === user._id;

  return (
    <div className="bg-[#08080d] text-white min-h-screen py-8 pb-32 bg-cyber-grid">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Profile Card Header */}
        <div className="bg-[#0e0e16] rounded-3xl border border-white/10 overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.8)] mb-8">
          
          {/* Cyber banner */}
          <div className="h-32 sm:h-40 bg-gradient-to-r from-[#181828] via-[#10101a] to-[#1a2818] border-b border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-cyber-dots opacity-30" />
            <div className="absolute top-4 right-4 flex items-center gap-2 font-mono text-[11px] text-[#c8ff00] bg-black/60 backdrop-blur-md border border-[#c8ff00]/40 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00] animate-pulse" />
              <span>NODE ACTIVE</span>
            </div>
          </div>

          <div className="px-6 sm:px-8 pb-8 -mt-14 sm:-mt-16 relative z-10">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
              
              {/* Profile Avatar */}
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 border-white/20 bg-[#161622] flex items-center justify-center overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.8)] flex-shrink-0">
                {user.profileImage ? (
                  <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-mono font-bold text-[#c8ff00]">{user.name?.charAt(0)}</span>
                )}
              </div>

              {/* Bio & Details */}
              <div className="text-center sm:text-left flex-grow min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="font-['Syne',sans-serif] text-2xl sm:text-3xl font-bold text-white flex items-center justify-center sm:justify-start gap-2">
                      {user.name}
                      <ShieldCheck size={18} className="text-[#c8ff00]" />
                    </h1>
                    {user.bio ? (
                      <p className="text-zinc-400 text-xs sm:text-sm mt-1 max-w-xl font-sans">{user.bio}</p>
                    ) : (
                      <p className="text-zinc-600 text-xs mt-1 italic font-mono">No telemetry manifesto recorded.</p>
                    )}
                  </div>

                  {isOwner && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="btn-secondary self-center sm:self-start flex items-center gap-2 text-xs font-mono py-2 px-4 rounded-full"
                    >
                      <Edit3 size={13} /> Edit Node
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-4 font-mono text-xs text-zinc-400">
                  <span className="flex items-center gap-1">
                    <MapPin size={13} className="text-[#a78bfa]" />
                    {user.city || 'City'}, {user.state || 'State'}{user.country ? ` · ${user.country}` : ''}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={13} className="text-[#c8ff00]" />
                    Online since {formatDate(user.createdAt)}
                  </span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Telemetry Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-[#0e0e16] rounded-2xl border border-white/10 p-5 text-center">
            <p className="font-mono text-2xl sm:text-3xl font-bold text-white">{stats?.listings || listings.length}</p>
            <p className="font-mono text-xs text-zinc-400 mt-1 uppercase tracking-wider">Wardrobe Fits</p>
          </div>

          <div className="bg-[#0e0e16] rounded-2xl border border-white/10 p-5 text-center">
            <p className="font-mono text-2xl sm:text-3xl font-bold text-[#c8ff00] flex items-center justify-center gap-1">
              <ArrowRightLeft size={18} /> {stats?.swaps || 0}
            </p>
            <p className="font-mono text-xs text-zinc-400 mt-1 uppercase tracking-wider">Completed Swaps</p>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-[#0e0e16] rounded-2xl border border-white/10 p-5 text-center">
            <p className="font-mono text-2xl sm:text-3xl font-bold text-white flex items-center justify-center gap-1">
              <Zap size={18} fill="#c8ff00" className="text-[#c8ff00]" />
              {formatCurrency(stats?.wardrobeValue ?? listings.reduce((sum, item) => sum + (item.estimatedValue || 0), 0))}
            </p>
            <p className="font-mono text-xs text-zinc-400 mt-1 uppercase tracking-wider">Wardrobe Valuation (INR)</p>
          </div>
        </div>

        {/* User's Wardrobe Fits */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-['Syne',sans-serif] text-xl sm:text-2xl font-bold text-white">{user.name}'s Digital Wardrobe</h2>
              <p className="text-zinc-500 font-mono text-xs mt-0.5">{listings.length} pieces available for barter</p>
            </div>
          </div>

          {listings.length === 0 ? (
            <div className="bg-[#0e0e16] rounded-3xl border border-white/10 p-12 text-center text-zinc-500 font-mono text-xs">
              No pieces published by this node yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map(listing => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>
          )}
        </div>

        {/* Edit Profile Modal */}
        {isEditing && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-[#101018] border border-white/15 rounded-3xl max-w-md w-full p-6 shadow-[0_20px_50px_rgba(0,0,0,0.9)] animate-in zoom-in-95">
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                <h3 className="font-['Syne',sans-serif] text-lg font-bold text-white">Modify Node Profile</h3>
                <button 
                  onClick={() => setIsEditing(false)} 
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Swapper Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="input-field text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Bio / Manifesto</label>
                  <textarea
                    rows={3}
                    placeholder="Describe your aesthetic and trade interests..."
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    className="input-field resize-none text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">City Node</label>
                    <input
                      type="text"
                      value={editForm.city}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Region / State</label>
                    <input
                      type="text"
                      value={editForm.state}
                      onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Subcontinent Country</label>
                  <select
                    value={editForm.country}
                    onChange={(e) => setEditForm({ ...editForm, country: e.target.value })}
                    className="input-field text-xs cursor-pointer"
                  >
                    {SUBCONTINENT_COUNTRY_NAMES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                  <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary text-xs font-mono py-2 px-4">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="btn-primary text-xs font-mono font-bold py-2 px-5">
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                    Save Telemetry
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Profile;
