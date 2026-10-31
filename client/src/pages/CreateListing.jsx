import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, X, Loader2, Zap, Sparkles } from 'lucide-react';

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
    state: ''
  });
  
  const [images, setImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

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
        
        {/* Card Container */}
        <div className="bg-[#0e0e16] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
          
          <div className="mb-8 border-b border-white/10 pb-6">
            <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#c8ff00]">
              <Zap size={14} fill="#c8ff00" />
              <span>DIGITAL WARDROBE TELEMETRY</span>
            </div>
            <h1 className="font-['Syne',sans-serif] font-bold text-3xl text-white">Initialize Piece on Grid</h1>
            <p className="text-zinc-400 font-sans text-xs sm:text-sm mt-1">
              Photograph dormant garments. The Aether engine computes fair Swap Value Points (SVP) for 100% fair trades.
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
                  placeholder="e.g. Stüssy, Nike, Carhartt" 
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
                  value={formData.city} 
                  onChange={handleChange} 
                  className="input-field" 
                  placeholder="e.g. Mumbai, Bengaluru" 
                />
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

            {/* SVP Notice */}
            <div className="bg-[#141420] border border-white/10 rounded-2xl p-4 flex items-start gap-3">
              <Sparkles size={18} className="text-[#c8ff00] flex-shrink-0 mt-0.5" />
              <p className="text-xs font-mono text-zinc-400 leading-relaxed">
                <strong className="text-white">Autonomous Valuation:</strong> Upon publishing, the AETHER engine assigns fair Swap Value Points (SVP) based on brand tier, garment type, and mint rating.
              </p>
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
