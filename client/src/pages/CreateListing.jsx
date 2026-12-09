import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, X, Loader2, Zap, Sparkles, Calculator, Check, RefreshCw } from 'lucide-react';
import { computeLiveSVP } from '../utils/calculator';
import { formatCurrency } from '../utils/formatCurrency';
import { SUBCONTINENT_COUNTRY_NAMES, SUBCONTINENT_HUBS } from '../utils/subcontinent';

const CATEGORIES = ['T-Shirt', 'Shirt', 'Jeans', 'Trousers', 'Jacket', 'Hoodie', 'Dress', 'Skirt', 'Shorts', 'Sweater', 'Shoes', 'Accessories', 'Other'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
const CONDITIONS = [
  { value: 'New', label: 'Mint 10/10 — Never worn with tags' },
  { value: 'Like New', label: 'Mint 9.5/10 — Worn once, pristine' },
  { value: 'Good', label: 'Good 8.5/10 — Light wear, no defects' },
  { value: 'Fair', label: 'Worn 7.0/10 — Vintage patina / visible wear' }
];

const CreateListing = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    brand: '',
    size: '',
    condition: '',
    city: '',
    state: '',
    country: 'India'
  });
  
  const [customEstimatedValue, setCustomEstimatedValue] = useState('');
  const [isManualOverride, setIsManualOverride] = useState(false);
  const [images, setImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  // Compute live SVP calculation
  const svpTelemetry = computeLiveSVP(formData.category, formData.brand, formData.condition);
  const effectiveSVP = isManualOverride && customEstimatedValue !== ''
    ? Number(customEstimatedValue)
    : svpTelemetry.totalSVP;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (images.length + files.length > 5) {
      return setError('Maximum 5 images allowed per piece');
    }

    setImages(prev => [...prev, ...files]);
    const newPreviewUrls = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(prev => [...prev, ...newPreviewUrls]);
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
    setPreviewUrls(previewUrls.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });

      // Pass user-specified or computed estimated swap value
      data.append('estimatedValue', effectiveSVP);
      
      images.forEach(image => {
        data.append('images', image);
      });

      const res = await axios.post('/api/listings', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      navigate(`/listings/${res.data.data.listing._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initialize piece on grid');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#08080d] text-white min-h-screen py-10 pb-32 bg-cyber-grid">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Card Container with Modern Glassmorphism */}
        <div className="bg-[#0e0e16]/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
          
          <div className="mb-8 border-b border-white/10 pb-6">
            <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#c8ff00]">
              <Zap size={14} fill="#c8ff00" />
              <span>DIGITAL WARDROBE TELEMETRY</span>
            </div>
            <h1 className="font-['Syne',sans-serif] font-bold text-3xl text-white">Initialize Piece on Grid</h1>
            <p className="text-zinc-400 font-sans text-xs sm:text-sm mt-1">
              Photograph dormant garments. Configure your estimated swap value and let the Aether engine compute fair Swap Value Points (SVP).
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 font-mono text-xs p-4 rounded-2xl mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Photos upload */}
            <div>
              <label className="block text-xs font-mono uppercase text-zinc-300 mb-3">
                Piece Photographs (Max 5)
              </label>
              
              <div className="flex flex-wrap gap-4">
                {previewUrls.map((url, index) => (
                  <div key={index} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-white/15 bg-[#141420]">
                    <img src={url} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                    <button 
                      type="button" 
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 hover:bg-black"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                
                {images.length < 5 && (
                  <label className="w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed border-white/15 hover:border-[#c8ff00] rounded-2xl cursor-pointer bg-[#12121a] hover:bg-[#161624] transition-all">
                    <Upload size={20} className="text-zinc-400 mb-1" />
                    <span className="text-[10px] font-mono text-zinc-400">Add Fit</span>
                    <input type="file" accept="image/jpeg, image/png, image/webp" multiple onChange={handleImageChange} className="hidden" />
                  </label>
                )}
              </div>
            </div>

            {/* Title & Brand */}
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
                  placeholder="e.g. Arc'teryx Beta LT Jacket" 
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Category</label>
                <select name="category" required value={formData.category} onChange={handleChange} className="input-field cursor-pointer">
                  <option value="">Select Category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Brand / Atelier</label>
                <input 
                  type="text" 
                  name="brand" 
                  value={formData.brand} 
                  onChange={handleChange} 
                  className="input-field" 
                  placeholder="e.g. Stüssy, Nike, Carhartt, Levi's" 
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Size</label>
                <select name="size" required value={formData.size} onChange={handleChange} className="input-field cursor-pointer">
                  <option value="">Select Size</option>
                  {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Condition Rating</label>
                <select name="condition" required value={formData.condition} onChange={handleChange} className="input-field cursor-pointer">
                  <option value="">Select Condition</option>
                  {CONDITIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">City Node</label>
                <input 
                  type="text" 
                  name="city" 
                  list="subcontinent-cities"
                  value={formData.city} 
                  onChange={handleChange} 
                  className="input-field" 
                  placeholder="e.g. Mumbai, Bengaluru, Dhaka" 
                />
                <datalist id="subcontinent-cities">
                  {SUBCONTINENT_HUBS.map(h => <option key={h.city} value={h.city} />)}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Region / State</label>
                <input 
                  type="text" 
                  name="state" 
                  value={formData.state} 
                  onChange={handleChange} 
                  className="input-field" 
                  placeholder="e.g. Maharashtra, Karnataka" 
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Subcontinent Country (South Asia Network)</label>
                <select name="country" value={formData.country} onChange={handleChange} className="input-field cursor-pointer">
                  {SUBCONTINENT_COUNTRY_NAMES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono uppercase text-zinc-300 mb-1">Details &amp; Provenance</label>
                <textarea 
                  name="description" 
                  required 
                  rows="3"
                  value={formData.description} 
                  onChange={handleChange} 
                  className="input-field resize-none text-xs" 
                  placeholder="Detail fit, measurements, provenance, or flaws..."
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
                  <span className="text-lg font-mono font-black text-[#c8ff00] drop-shadow-[0_0_12px_rgba(200,255,0,0.3)]">
                    {formatCurrency(svpTelemetry.totalSVP)}
                  </span>
                </div>
              </div>

              {/* Formula Step-by-Step Breakdown */}
              <div className="grid grid-cols-3 gap-2 py-3 px-3.5 bg-[#0a0a10]/80 rounded-2xl border border-white/5 font-mono text-xs mb-4">
                <div>
                  <span className="text-[10px] text-zinc-500 block uppercase">Base ({formData.category || 'Garment'})</span>
                  <span className="text-zinc-200 font-bold">{formatCurrency(svpTelemetry.base)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block uppercase">Brand ({svpTelemetry.tier})</span>
                  <span className="text-zinc-200 font-bold">× {svpTelemetry.brandMultiplier}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block uppercase">Condition ({formData.condition || 'Rated'})</span>
                  <span className="text-zinc-200 font-bold">× {svpTelemetry.conditionMultiplier}</span>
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
                      Keep auto-suggested Indian Rupee valuation or set your own custom fair exchange value.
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
                    Final valuation for trade parity:
                  </span>
                  <span className="font-bold text-white font-mono bg-[#161622] px-2.5 py-1 rounded-lg border border-white/10">
                    {formatCurrency(effectiveSVP)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-white/10">
              <button 
                type="submit" 
                disabled={loading} 
                className="btn-primary text-xs font-mono font-bold px-8 py-3.5 rounded-full"
              >
                {loading ? <><Loader2 className="animate-spin mr-2" size={16} /> Transmitting Piece...</> : 'Transmit to Grid'}
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};

export default CreateListing;