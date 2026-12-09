import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, X, Loader2, Trash2, Zap, Calculator, RefreshCw, Check } from 'lucide-react';
import { computeLiveSVP } from '../utils/calculator';
import { formatCurrency } from '../utils/formatCurrency';

const CATEGORIES = ['T-Shirt', 'Shirt', 'Jeans', 'Trousers', 'Jacket', 'Hoodie', 'Dress', 'Skirt', 'Shorts', 'Sweater', 'Shoes', 'Accessories', 'Other'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
const CONDITIONS = [
  { value: 'New', label: 'Mint 10/10 — Never worn with tags' },
  { value: 'Like New', label: 'Mint 9.5/10 — Worn once, pristine' },
  { value: 'Good', label: 'Good 8.5/10 — Light wear, no defects' },
  { value: 'Fair', label: 'Worn 7.0/10 — Vintage patina / visible wear' }
];

const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '', description: '', category: '', brand: '', size: '', condition: ''
  });

  const [customEstimatedValue, setCustomEstimatedValue] = useState('');
  const [isManualOverride, setIsManualOverride] = useState(false);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [newPreviewUrls, setNewPreviewUrls] = useState([]);

  // Compute live SVP calculation
  const svpTelemetry = computeLiveSVP(formData.category, formData.brand, formData.condition);
  const effectiveSVP = isManualOverride && customEstimatedValue !== ''
    ? Number(customEstimatedValue)
    : (customEstimatedValue !== '' ? Number(customEstimatedValue) : svpTelemetry.totalSVP);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await axios.get(`/api/listings/${id}`);
        const listing = res.data.data.listing;
        setFormData({
          title: listing.title,
          description: listing.description,
          category: listing.category,
          brand: listing.brand,
          size: listing.size,
          condition: listing.condition,
        });
        if (listing.estimatedValue) {
          setCustomEstimatedValue(String(listing.estimatedValue));
          setIsManualOverride(true);
        }
        setExistingImages(listing.images || []);
      } catch (err) {
        setError('Failed to load piece from grid');
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNewImages = (e) => {
    const files = Array.from(e.target.files);
    const total = existingImages.length + newImages.length + files.length;
    if (total > 5) return setError('Maximum 5 images allowed');
    setNewImages(prev => [...prev, ...files]);
    setNewPreviewUrls(prev => [...prev, ...files.map(f => URL.createObjectURL(f))]);
  };

  const removeExistingImage = (imgId) => {
    if (existingImages.length + newImages.length <= 1) {
      return setError('At least 1 image is required');
    }
    setExistingImages(existingImages.filter(img => img._id !== imgId));
  };

  const removeNewImage = (index) => {
    setNewImages(newImages.filter((_, i) => i !== index));
    setNewPreviewUrls(newPreviewUrls.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      data.append('estimatedValue', effectiveSVP);
      
      const keepImageIds = existingImages.map(img => img._id);
      data.append('keepImages', JSON.stringify(keepImageIds));
      
      newImages.forEach(file => data.append('images', file));

      await axios.put(`/api/listings/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      navigate(`/listings/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update piece');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Terminate this piece listing from the Aether grid?')) return;
    setDeleting(true);
    try {
      await axios.delete(`/api/listings/${id}`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove listing');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#08080d] text-[#c8ff00]">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-mono text-xs uppercase text-zinc-400">Loading Piece Telemetry...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#08080d] text-white min-h-screen py-10 pb-32 bg-cyber-grid">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-[#0e0e16]/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-6">
            <div>
              <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#c8ff00]">
                <Zap size={14} fill="#c8ff00" />
                <span>MODIFY TELEMETRY</span>
              </div>
              <h1 className="font-['Syne',sans-serif] font-bold text-3xl text-white">Edit Piece Specifications</h1>
            </div>
            
            <button 
              type="button" 
              onClick={handleDelete} 
              disabled={deleting}
              className="btn-destructive text-xs font-mono py-2 px-3"
            >
              {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
              <span>Delist Piece</span>
            </button>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 font-mono text-xs p-4 rounded-2xl mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Photos */}
            <div>
              <label className="block text-xs font-mono uppercase text-zinc-300 mb-3">Photographs</label>
              <div className="flex flex-wrap gap-4">
                {existingImages.map(img => (
                  <div key={img._id} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-white/15 bg-[#141420]">
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                    <button 
                      type="button" 
                      onClick={() => removeExistingImage(img._id)}
                      className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 hover:bg-black"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}

                {newPreviewUrls.map((url, i) => (
                  <div key={i} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-[#c8ff00]/40 bg-[#141420]">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button 
                      type="button" 
                      onClick={() => removeNewImage(i)}
                      className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 hover:bg-black"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}

                {existingImages.length + newImages.length < 5 && (
                  <label className="w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed border-white/15 hover:border-[#c8ff00] rounded-2xl cursor-pointer bg-[#12121a] hover:bg-[#161624] transition-all">
                    <Upload size={20} className="text-zinc-400 mb-1" />
                    <span className="text-[10px] font-mono text-zinc-400">Upload</span>
                    <input type="file" accept="image/jpeg, image/png, image/webp" multiple onChange={handleNewImages} className="hidden" />
                  </label>
                )}
              </div>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Piece Title</label>
                <input 
                  type="text" 
                  name="title" 
                  required 
                  value={formData.title} 
                  onChange={handleChange} 
                  className="input-field" 
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Category</label>
                <select name="category" required value={formData.category} onChange={handleChange} className="input-field">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Brand</label>
                <input 
                  type="text" 
                  name="brand" 
                  value={formData.brand} 
                  onChange={handleChange} 
                  className="input-field" 
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Size</label>
                <select name="size" required value={formData.size} onChange={handleChange} className="input-field">
                  {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Condition</label>
                <select name="condition" required value={formData.condition} onChange={handleChange} className="input-field">
                  {CONDITIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Description &amp; Notes</label>
                <textarea 
                  name="description" 
                  required 
                  rows="3"
                  value={formData.description} 
                  onChange={handleChange} 
                  className="input-field resize-none text-xs" 
                />
              </div>
            </div>

            {/* ===================== SWAP VALUE CALCULATOR WIDGET ===================== */}
            <div className="bg-[#12121e]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#c8ff00]/15 border border-[#c8ff00]/40 flex items-center justify-center text-[#c8ff00]">
                    <Calculator size={16} />
                  </div>
                  <div>
                    <h3 className="font-['Syne',sans-serif] font-bold text-sm text-white flex items-center gap-2">
                      Swap Value Points (SVP) Engine
                    </h3>
                    <p className="text-[11px] font-mono text-zinc-400">Live deterministic algorithm valuation</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block">Estimated Valuation</span>
                  <span className="text-lg font-mono font-black text-[#c8ff00]">
                    {formatCurrency(svpTelemetry.totalSVP)}
                  </span>
                </div>
              </div>

              {/* Set Estimated Swap Value Input (INR ₹) */}
              <div className="pt-3 border-t border-white/10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="block text-xs font-mono uppercase text-zinc-300 font-semibold mb-0.5">
                      Set Estimated Swap Value (₹ INR)
                    </label>
                    <p className="text-[11px] text-zinc-400 font-sans">
                      Keep auto-calculated Indian Rupee valuation or customize the barter value.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative w-36">
                      <input
                        type="number"
                        min="50"
                        max="25000"
                        placeholder={String(svpTelemetry.totalSVP)}
                        value={isManualOverride ? customEstimatedValue : ''}
                        onChange={(e) => {
                          setIsManualOverride(true);
                          setCustomEstimatedValue(e.target.value);
                        }}
                        className="input-field text-xs font-mono font-bold text-[#c8ff00] py-2 px-3 pl-7 text-right"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-zinc-400">
                        ₹
                      </span>
                    </div>

                    {isManualOverride && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsManualOverride(false);
                          setCustomEstimatedValue('');
                        }}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-white transition-colors"
                        title="Reset to algorithm valuation"
                      >
                        <RefreshCw size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs font-mono text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <Check size={13} className="text-[#c8ff00]" />
                    Effective value on grid:
                  </span>
                  <span className="font-bold text-white font-mono bg-[#161622] px-2.5 py-1 rounded-lg border border-white/10">
                    {formatCurrency(effectiveSVP)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
              <button 
                type="button" 
                onClick={() => navigate(`/listings/${id}`)}
                className="btn-secondary text-xs font-mono py-2.5 px-6"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={saving} 
                className="btn-primary text-xs font-mono font-bold py-2.5 px-7"
              >
                {saving ? <><Loader2 className="animate-spin mr-1.5" size={14} /> Saving...</> : 'Save Modifications'}
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};

export default EditListing;