import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowRight, 
  Compass, 
  Zap, 
  Recycle, 
  Droplets, 
  Wind, 
  Search, 
  Truck, 
  Radio, 
  ChevronDown, 
  SlidersHorizontal,
  ArrowLeftRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import ListingCard from '../components/ListingCard';
import { useAuth } from '../context/AuthContext';
import { handleImageError } from '../utils/imageFallback';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCourierScope, setSelectedCourierScope] = useState('national'); // 'local' or 'national'
  const [selectedSize, setSelectedSize] = useState('All');
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [maxSvp, setMaxSvp] = useState(2000);

  const categories = ['All', 'Jacket', 'Hoodie', 'T-Shirt', 'Shirt', 'Jeans', 'Shoes', 'Dress', 'Accessories'];

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/listings?limit=12&sort=-createdAt');
      setListings(res.data.data.listings || []);
    } catch (err) {
      console.error('Failed to load listings', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter listings based on current search & tags
  const filteredListings = listings.filter(item => {
    const matchesSearch = !searchQuery || 
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.country?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCat = selectedCategory === 'All' || 
      item.category?.toLowerCase() === selectedCategory.toLowerCase();
    
    const matchesSize = selectedSize === 'All' || item.size === selectedSize;
    const matchesCond = selectedCondition === 'All' || item.condition === selectedCondition;
    const matchesSvp = !item.estimatedValue || item.estimatedValue <= maxSvp;

    return matchesSearch && matchesCat && matchesSize && matchesCond && matchesSvp;
  });

  // Calculate environmental metrics based on community activity
  const itemsCount = listings.length || 14;
  const textileWasteDiverted = Math.round(itemsCount * 1.8);
  const waterSavedLiters = Math.round(itemsCount * 2700);
  const co2AvoidedKg = Math.round(itemsCount * 14.5);

  return (
    <div className="min-h-screen bg-[#08080d] text-white flex flex-col relative overflow-hidden bg-cyber-grid">
      
      {/* Glow orb accents in background */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-[#c8ff00]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-purple-600/5 rounded-full blur-[160px] pointer-events-none" />

      {/* ===================== HERO SECTION (Screenshot 1) ===================== */}
      <section className="relative pt-10 sm:pt-16 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Bold Neo-Editorial Copy */}
          <div className="lg:col-span-7 flex flex-col justify-center z-10">
            {/* Tagline */}
            <div className="flex items-center gap-2 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#c8ff00] animate-pulse shadow-[0_0_8px_#c8ff00]"></span>
              <p className="font-mono text-xs sm:text-sm font-bold tracking-widest text-[#c8ff00] uppercase">
                INDIAN SUBCONTINENT · ECO-FUTURISM · ZERO RUPEES
              </p>
            </div>

            {/* Massive Display Title */}
            <h1 className="font-['Syne',sans-serif] font-extrabold text-5xl sm:text-6xl md:text-7xl lg:text-[5.4rem] tracking-tight leading-[0.92] text-white uppercase mb-6">
              WEAR IT.<br />
              <span className="text-[#c8ff00] drop-shadow-[0_0_35px_rgba(200,255,0,0.35)]">TRADE IT.</span><br />
              NEVER BUY<br />
              NEW.
            </h1>

            {/* Subtitle */}
            <p className="text-zinc-400 text-base sm:text-lg max-w-xl font-normal leading-relaxed mb-8">
              The Indian Subcontinent barter grid for conscious wardrobes. Match fair Rupee (₹) swap valuations across South Asia and rotate fits without spending cash.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 mb-12">
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="btn-primary text-sm sm:text-base font-mono font-bold px-7 py-3.5 rounded-full shadow-[0_0_25px_rgba(200,255,0,0.3)] hover:shadow-[0_0_35px_rgba(200,255,0,0.5)] transition-all flex items-center gap-2 group"
              >
                <span>Open Digital Wardrobe</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>

              <a
                href="#the-swap-grid"
                className="btn-secondary text-sm sm:text-base font-mono px-6 py-3.5 rounded-full flex items-center gap-2"
              >
                <Compass size={18} className="text-[#a78bfa]" />
                <span>Explore Nearby Swaps</span>
              </a>
            </div>

            {/* Impact Metric Cards (Screenshot 1) */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-xl">
              {/* Card 1: Textile Waste */}
              <div className="bg-[#111118]/80 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between">
                <Recycle size={18} className="text-[#c8ff00] mb-2" />
                <div>
                  <p className="font-mono font-black text-xl sm:text-2xl text-white leading-tight">
                    {textileWasteDiverted} <span className="text-xs font-normal text-zinc-400 font-sans">kg</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 font-sans mt-0.5 leading-tight">Textile Waste Diverted</p>
                </div>
              </div>

              {/* Card 2: Water Saved */}
              <div className="bg-[#111118]/80 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between">
                <Droplets size={18} className="text-cyan-400 mb-2" />
                <div>
                  <p className="font-mono font-black text-xl sm:text-2xl text-white leading-tight">
                    {waterSavedLiters.toLocaleString()} <span className="text-xs font-normal text-zinc-400 font-sans">L</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 font-sans mt-0.5 leading-tight">Water Saved</p>
                </div>
              </div>

              {/* Card 3: CO2 Avoided */}
              <div className="bg-[#111118]/80 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between">
                <Wind size={18} className="text-emerald-400 mb-2" />
                <div>
                  <p className="font-mono font-black text-xl sm:text-2xl text-white leading-tight">
                    {co2AvoidedKg} <span className="text-xs font-normal text-zinc-400 font-sans">kg</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 font-sans mt-0.5 leading-tight">CO2 Avoided</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Hero Showcase Visual (Screenshot 1) */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[440px] aspect-[4/5] rounded-3xl overflow-hidden border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.8)] bg-[#12121c]">
              
              {/* Editorial Fashion Photography */}
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&auto=format&fit=crop&q=80"
                alt="Aether Editorial Archive"
                className="w-full h-full object-cover grayscale-[0.15] contrast-105"
                onError={(e) => handleImageError(e)}
              />

              {/* Editorial Label Overlay */}
              <div className="absolute top-4 left-4 font-mono text-xs uppercase tracking-widest text-white/70">
                Aether editorial
              </div>

              {/* Floating Live Radar Pill (Screenshot 1 top right) */}
              <div className="absolute top-4 right-4 bg-[#0a0a10]/85 backdrop-blur-xl border border-white/15 rounded-xl px-3.5 py-2 text-right shadow-lg">
                <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#a78bfa]">
                  LIVE RADAR
                </p>
                <p className="text-xs font-mono font-bold text-white mt-0.5">
                  8 swappers online
                </p>
                <p className="text-[10px] font-mono text-zinc-500">
                  cities on grid
                </p>
              </div>

              {/* Floating Session MVP Swap Card (Screenshot 1 bottom) */}
              <div className="absolute bottom-4 left-4 right-4 bg-[#0d0d14]/90 backdrop-blur-2xl border border-white/15 rounded-2xl p-3 shadow-[0_15px_35px_rgba(0,0,0,0.9)]">
                <div className="flex items-center justify-between text-[10px] font-mono mb-2">
                  <span className="text-[#c8ff00] font-bold tracking-wider uppercase">SESSION MVP SWAP</span>
                  <span className="text-zinc-400 font-semibold">100% FAIR</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1544441893-675973e31985?w=150&auto=format&fit=crop&q=80"
                      alt="Zara Trench"
                      className="w-11 h-11 rounded-lg object-cover ring-1 ring-white/20"
                    />
                    <ArrowLeftRight size={13} className="text-[#c8ff00]" />
                    <img
                      src="https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=150&auto=format&fit=crop&q=80"
                      alt="Nuptse 700"
                      className="w-11 h-11 rounded-lg object-cover ring-1 ring-white/20"
                    />
                  </div>

                  <div className="min-w-0 flex-grow">
                    <p className="text-xs font-bold text-white truncate">
                      Zara Trench ⇄ Nuptse 700
                    </p>
                    <p className="text-[10px] font-mono text-zinc-400 mt-0.5 truncate">
                      VERIFIED TRADE · ₹880 vs ₹860 INR
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ===================== LIVE SWAPS TICKER (Screenshot 3) ===================== */}
      <section className="border-y border-white/10 bg-[#0a0a10]/80 backdrop-blur-md py-3 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          {/* Badge */}
          <div className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c8ff00]/10 border border-[#c8ff00]/40 text-[#c8ff00] font-mono text-xs font-bold uppercase tracking-wider">
            <Radio size={12} className="animate-pulse" />
            <span>LIVE SWAPS</span>
          </div>

          {/* Marquee ticker */}
          <div className="flex-grow overflow-hidden whitespace-nowrap text-xs font-mono text-zinc-400">
            <div className="inline-block animate-[marquee_25s_linear_infinite]">
              <span className="mx-4 text-zinc-200">● Arc'teryx Beta LT ⇄ Salomon XT-6 <span className="text-[#c8ff00] font-semibold">(Bandra West)</span></span>
              <span className="mx-4 text-zinc-200">● Stüssy 8-Ball Mohair ⇄ Carhartt Detroit Jacket <span className="text-[#c8ff00] font-semibold">(Indiranagar)</span></span>
              <span className="mx-4 text-zinc-200">● Acne Studios 1996 Denim ⇄ Maison Margiela Replica <span className="text-[#c8ff00] font-semibold">(Hauz Khas)</span></span>
              <span className="mx-4 text-zinc-200">● Nike ACG Therma-FIT ⇄ New Balance 990v5 <span className="text-[#c8ff00] font-semibold">(Koramangala)</span></span>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== CONTROLS & FILTER BAR (Screenshot 3) ===================== */}
      <section id="the-swap-grid" className="pt-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="bg-[#0f0f17] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-[0_15px_40px_rgba(0,0,0,0.6)]">
          
          {/* Top row: Search input + Courier / Radar Scope Toggle */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 mb-4">
            
            {/* Search Input */}
            <div className="relative flex-grow">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brand, piece, colour, city..."
                className="w-full bg-[#151520] border border-white/10 hover:border-white/20 focus:border-[#c8ff00] focus:ring-1 focus:ring-[#c8ff00] rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder:text-zinc-500 transition-all focus:outline-none"
              />
            </div>

            {/* Courier Mode Switcher (Screenshot 3) */}
            <div className="flex items-center bg-[#151520] border border-white/10 rounded-xl p-1 gap-1 flex-shrink-0">
              <button
                type="button"
                onClick={() => setSelectedCourierScope('local')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono transition-all ${
                  selectedCourierScope === 'local'
                    ? 'bg-[#c8ff00] text-black font-bold shadow-[0_0_12px_rgba(200,255,0,0.3)]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Compass size={14} />
                <span>Hyper-Local Radar <span className="opacity-70 text-[10px]">5-25 km</span></span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedCourierScope('national')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono transition-all ${
                  selectedCourierScope === 'national'
                    ? 'bg-[#c8ff00] text-black font-bold shadow-[0_0_12px_rgba(200,255,0,0.3)]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Truck size={14} />
                <span>Subcontinent Courier <span className="opacity-70 text-[10px]">South Asia</span></span>
              </button>
            </div>

          </div>

          {/* Bottom row: Category Pills + Filter Dropdowns + SVP range */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/5 text-xs font-mono">
            
            {/* Categories */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-zinc-500 uppercase tracking-wider text-[11px] mr-1 hidden sm:inline">
                CATEGORY
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full border transition-all ${
                    selectedCategory === cat
                      ? 'bg-white text-black font-bold border-white'
                      : 'bg-[#151520] border-white/10 text-zinc-400 hover:text-white hover:border-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Dropdown Filters & SVP Slider */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-zinc-600 hidden md:inline">|</span>

              {/* Size Select */}
              <div className="relative">
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="bg-[#151520] border border-white/10 text-zinc-300 rounded-lg px-3 py-1.5 pr-8 appearance-none focus:outline-none focus:border-[#c8ff00] cursor-pointer"
                >
                  <option value="All">Size · All</option>
                  <option value="XS">Size · XS</option>
                  <option value="S">Size · S</option>
                  <option value="M">Size · M</option>
                  <option value="L">Size · L</option>
                  <option value="XL">Size · XL</option>
                </select>
                <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
              </div>

              {/* Condition Select */}
              <div className="relative">
                <select
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                  className="bg-[#151520] border border-white/10 text-zinc-300 rounded-lg px-3 py-1.5 pr-8 appearance-none focus:outline-none focus:border-[#c8ff00] cursor-pointer"
                >
                  <option value="All">Condition · All</option>
                  <option value="New">Mint 10/10</option>
                  <option value="Like New">Mint 9.5/10</option>
                  <option value="Good">Good 8.5/10</option>
                  <option value="Fair">Worn 7/10</option>
                </select>
                <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
              </div>

              {/* INR Value Range indicator */}
              <div className="flex items-center gap-2 bg-[#151520] border border-white/10 px-3 py-1.5 rounded-lg text-zinc-300">
                <span className="text-zinc-500">INR ₹</span>
                <input
                  type="range"
                  min="150"
                  max="2500"
                  step="50"
                  value={maxSvp}
                  onChange={(e) => setMaxSvp(Number(e.target.value))}
                  className="w-16 accent-[#c8ff00] cursor-pointer"
                />
                <span className="text-[#c8ff00] font-semibold">₹0–₹{maxSvp}</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ===================== THE SWAP GRID (Screenshot 2 & 3) ===================== */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <h2 className="font-['Syne',sans-serif] font-bold text-3xl sm:text-4xl text-white tracking-tight">
              The Swap Grid
            </h2>
            <p className="text-zinc-400 font-mono text-xs sm:text-sm mt-1">
              {filteredListings.length} pieces within courier range · sorted by proximity
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-[#c8ff00] bg-[#c8ff00]/10 border border-[#c8ff00]/30 px-3 py-1.5 rounded-full w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00] animate-pulse"></span>
            <span>SYNCED WITH AETHER GRID</span>
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-[#111118] border border-white/5 rounded-3xl aspect-[3/4] animate-pulse" />
            ))}
          </div>
        ) : filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredListings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="bg-[#111118] border border-white/10 rounded-3xl p-12 text-center max-w-lg mx-auto">
            <p className="font-mono text-base text-zinc-300 font-semibold mb-2">No items match current telemetry</p>
            <p className="text-xs text-zinc-500 mb-6 font-sans">
              Expand your filters or initialize the first swap in your neighborhood.
            </p>
            <Link to="/listings/create" className="btn-primary text-xs font-mono">
              Initialize Piece Listing
            </Link>
          </div>
        )}

        {/* Grid Footer CTA */}
        <div className="mt-12 text-center">
          <Link
            to="/listings"
            className="btn-secondary text-sm font-mono px-8 py-3 rounded-full inline-flex items-center gap-2 group"
          >
            <span>View All Nodes in Matrix</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </section>

      {/* ===================== THREE-STEP PROTOCOL SECTION ===================== */}
      <section className="py-20 border-t border-white/10 bg-[#0a0a10]/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="font-mono text-xs font-bold text-[#c8ff00] uppercase tracking-widest mb-2">
              ZERO-CURRENCY CIRCULAR PROTOCOL
            </p>
            <h3 className="font-['Syne',sans-serif] font-bold text-3xl sm:text-4xl text-white">
              How AETHER//SWAP Works
            </h3>
            <p className="text-zinc-400 text-sm mt-3">
              Rotate designer garments, archive streetwear, and staples without monetary transaction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="bg-[#111118] border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:border-white/20 transition-all">
              <div>
                <span className="font-mono text-xs font-bold text-[#c8ff00] bg-[#c8ff00]/10 border border-[#c8ff00]/30 px-3 py-1 rounded-full">
                  STEP 01
                </span>
                <h4 className="font-['Syne',sans-serif] font-bold text-xl text-white mt-6 mb-3">
                  Upload Digital Wardrobe
                </h4>
                <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-sans">
                  Photograph dormant garments. Our AI telemetry analyzes brand pedigree, condition, and assigns fair Swap Value Points (SVP).
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-white/5 font-mono text-[11px] text-zinc-500">
                0% FEES · INSTANT VALUATION
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-[#111118] border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:border-white/20 transition-all">
              <div>
                <span className="font-mono text-xs font-bold text-[#c8ff00] bg-[#c8ff00]/10 border border-[#c8ff00]/30 px-3 py-1 rounded-full">
                  STEP 02
                </span>
                <h4 className="font-['Syne',sans-serif] font-bold text-xl text-white mt-6 mb-3">
                  Radar Match & Propose
                </h4>
                <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-sans">
                  Locate swappers within hyper-local radius (5-25 km) or across the Indian Subcontinent. Lock in parity proposals with 100% fair INR valuation matching.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-white/5 font-mono text-[11px] text-zinc-500">
                PROXIMITY RADAR · FAIR PARITY
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-[#111118] border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:border-white/20 transition-all">
              <div>
                <span className="font-mono text-xs font-bold text-[#c8ff00] bg-[#c8ff00]/10 border border-[#c8ff00]/30 px-3 py-1 rounded-full">
                  STEP 03
                </span>
                <h4 className="font-['Syne',sans-serif] font-bold text-xl text-white mt-6 mb-3">
                  Chat & P2P Exchange
                </h4>
                <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-sans">
                  Negotiate directly on encrypted chat. Meet in person or dispatch tracked courier. Confirm swap and keep the cycle alive.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-white/5 font-mono text-[11px] text-zinc-500">
                ZERO RUPEES · ZERO LANDFILL
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ===================== BOTTOM CALL TO ACTION ===================== */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full text-center">
        <div className="bg-gradient-to-b from-[#14141e] to-[#0c0c14] border border-white/15 rounded-3xl p-8 sm:p-14 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
          
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#c8ff00]/10 rounded-full blur-[90px] pointer-events-none" />

          <div className="relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-[#c8ff00] text-black flex items-center justify-center mx-auto mb-6 shadow-[0_0_25px_rgba(200,255,0,0.4)]">
              <Zap size={24} fill="black" />
            </div>

            <h3 className="font-['Syne',sans-serif] font-extrabold text-3xl sm:text-5xl text-white uppercase tracking-tight mb-4">
              Enter The Barter Grid
            </h3>

            <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto mb-8 font-sans">
              Join thousands of conscious swappers saving money and diverting tons of textiles from landfills every month.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/register"
                className="btn-primary font-mono text-sm sm:text-base px-8 py-3.5 rounded-full"
              >
                Create Digital Wardrobe
              </Link>
              <Link
                to="/listings"
                className="btn-secondary font-mono text-sm sm:text-base px-8 py-3.5 rounded-full"
              >
                Browse Network
              </Link>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};

export default Home;
