import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, Loader2, X, Compass, Truck, ChevronDown, Zap } from 'lucide-react';
import ListingCard from '../components/ListingCard';
import { SUBCONTINENT_COUNTRY_NAMES } from '../utils/subcontinent';

const CATEGORIES = ['All', 'T-Shirt', 'Shirt', 'Jeans', 'Trousers', 'Jacket', 'Hoodie', 'Dress', 'Skirt', 'Shorts', 'Sweater', 'Shoes', 'Accessories', 'Other'];
const SIZES = ['All', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
const CONDITIONS = ['All', 'New', 'Like New', 'Good', 'Fair'];

const Listings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [courierScope, setCourierScope] = useState('national'); // 'local' or 'national'
  
  // Filter state
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    size: 'All',
    condition: 'All',
    country: 'All',
    city: '',
    brand: '',
    sort: 'newest',
    maxSvp: 2500
  });

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category && filters.category !== 'All') params.append('category', filters.category);
      if (filters.size && filters.size !== 'All') params.append('size', filters.size);
      if (filters.condition && filters.condition !== 'All') params.append('condition', filters.condition);
      if (filters.country && filters.country !== 'All') params.append('country', filters.country);
      if (filters.city) params.append('city', filters.city);
      if (filters.brand) params.append('brand', filters.brand);
      if (filters.sort) params.append('sort', filters.sort);
      params.append('limit', '100');

      const res = await axios.get(`/api/listings?${params.toString()}`);
      setListings(res.data.data.listings || []);
    } catch (err) {
      setError('Telemetry link disrupted. Unable to retrieve grid items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 250);
    return () => clearTimeout(timer);
  }, [filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: 'All',
      size: 'All',
      condition: 'All',
      country: 'All',
      city: '',
      brand: '',
      sort: 'newest',
      maxSvp: 2500
    });
  };

  const hasActiveFilters = filters.search || (filters.category && filters.category !== 'All') || 
    (filters.size && filters.size !== 'All') || (filters.condition && filters.condition !== 'All') || 
    (filters.country && filters.country !== 'All') || filters.city || filters.brand;

  return (
    <div className="bg-[#08080d] text-white min-h-screen pb-32 bg-cyber-grid">
      
      {/* Search & Controller Sticky Bar */}
      <div className="bg-[#0b0b12]/90 backdrop-blur-xl border-b border-white/10 sticky top-16 z-30 shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          
          {/* Main search and scope controls */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            
            {/* Search Input */}
            <div className="relative flex-grow">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search brand, piece, colour, city..."
                className="w-full bg-[#12121c] border border-white/10 hover:border-white/20 focus:border-[#c8ff00] focus:ring-1 focus:ring-[#c8ff00] rounded-xl pl-11 pr-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none transition-all"
              />
            </div>

            {/* Courier Radar Toggle */}
            <div className="flex items-center bg-[#12121c] border border-white/10 rounded-xl p-1 gap-1 flex-shrink-0">
              <button
                type="button"
                onClick={() => setCourierScope('local')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                  courierScope === 'local'
                    ? 'bg-[#c8ff00] text-black font-bold shadow-[0_0_12px_rgba(200,255,0,0.3)]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Compass size={13} />
                <span>Hyper-Local <span className="opacity-70 text-[10px]">5-25 km</span></span>
              </button>

              <button
                type="button"
                onClick={() => setCourierScope('national')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                  courierScope === 'national'
                    ? 'bg-[#c8ff00] text-black font-bold shadow-[0_0_12px_rgba(200,255,0,0.3)]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Truck size={13} />
                <span>Subcontinent Courier <span className="opacity-70 text-[10px]">South Asia</span></span>
              </button>
            </div>

            {/* Sort & Filter Button */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <select 
                name="sort" 
                value={filters.sort} 
                onChange={handleFilterChange}
                className="bg-[#12121c] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-zinc-300 focus:outline-none focus:border-[#c8ff00] cursor-pointer"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="price_low">Sort: Value (₹) Low to High</option>
                <option value="price_high">Sort: Value (₹) High to Low</option>
              </select>

              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono border transition-all ${
                  showFilters 
                    ? 'bg-[#c8ff00] text-black font-bold border-[#c8ff00]' 
                    : 'bg-[#12121c] border-white/10 text-zinc-300 hover:text-white hover:border-white/20'
                }`}
              >
                <Filter size={14} />
                <span>Filters</span>
              </button>
            </div>

          </div>

          {/* Category Chips Bar */}
          <div className="flex items-center gap-2 overflow-x-auto py-2.5 mt-2 border-t border-white/5 no-scrollbar text-xs font-mono">
            <span className="text-zinc-500 uppercase text-[11px] mr-1 flex-shrink-0">CATEGORY</span>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setFilters({ ...filters, category: cat })}
                className={`px-3 py-1 rounded-full border whitespace-nowrap transition-all ${
                  filters.category === cat
                    ? 'bg-white text-black font-bold border-white'
                    : 'bg-[#12121c] border-white/10 text-zinc-400 hover:text-white hover:border-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Expandable Advanced Filters */}
          {showFilters && (
            <div className="pt-4 border-t border-white/10 grid grid-cols-2 md:grid-cols-5 gap-3 text-xs font-mono animate-in slide-in-from-top-2">
              <div>
                <label className="block text-zinc-400 mb-1">SUBCONTINENT NATION</label>
                <select name="country" value={filters.country} onChange={handleFilterChange} className="input-field py-2 text-xs">
                  <option value="All">All South Asia</option>
                  {SUBCONTINENT_COUNTRY_NAMES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">SIZE</label>
                <select name="size" value={filters.size} onChange={handleFilterChange} className="input-field py-2 text-xs">
                  {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">CONDITION</label>
                <select name="condition" value={filters.condition} onChange={handleFilterChange} className="input-field py-2 text-xs">
                  {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">CITY / NODE</label>
                <input
                  type="text"
                  name="city"
                  placeholder="e.g. Mumbai, Dhaka, Colombo"
                  value={filters.city}
                  onChange={handleFilterChange}
                  className="input-field py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">BRAND</label>
                <input
                  type="text"
                  name="brand"
                  placeholder="e.g. Fabindia, Nike, Zara"
                  value={filters.brand}
                  onChange={handleFilterChange}
                  className="input-field py-2 text-xs"
                />
              </div>

              {hasActiveFilters && (
                <div className="col-span-2 md:col-span-5 flex justify-end pt-2">
                  <button 
                    onClick={clearFilters} 
                    className="text-xs font-mono text-[#c8ff00] hover:underline flex items-center gap-1"
                  >
                    <X size={13} /> Reset Filter Matrix
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Main Grid Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Telemetry Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <h1 className="font-['Syne',sans-serif] font-bold text-3xl sm:text-4xl text-white tracking-tight">
              The Swap Grid
            </h1>
            <p className="text-zinc-400 font-mono text-xs sm:text-sm mt-1">
              {listings.length} pieces within courier range · sorted by {filters.sort === 'newest' ? 'proximity & time' : 'SVP'}
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-[#c8ff00] bg-[#c8ff00]/10 border border-[#c8ff00]/30 px-3 py-1.5 rounded-full w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00] animate-pulse"></span>
            <span>SYNCED WITH AETHER GRID</span>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-2xl text-center mb-8 font-mono text-xs">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-[#111118] border border-white/5 rounded-3xl aspect-[3/4] animate-pulse" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="bg-[#111118] border border-white/10 rounded-3xl p-12 text-center max-w-xl mx-auto mt-6">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4 text-zinc-500">
              <Search size={28} />
            </div>
            <h3 className="font-['Syne',sans-serif] font-bold text-xl text-white mb-2">No pieces matching telemetry</h3>
            <p className="text-zinc-400 text-xs sm:text-sm font-sans mb-6">
              Try adjusting your filters or search keywords to discover more wardrobe pieces.
            </p>
            <button onClick={clearFilters} className="btn-secondary text-xs font-mono">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}

      </div>

    </div>
  );
};

export default Listings;
