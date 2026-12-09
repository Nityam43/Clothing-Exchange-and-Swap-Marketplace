import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calculator, 
  ArrowLeftRight, 
  Sparkles, 
  Scale, 
  Tag, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle,
  Zap,
  RotateCcw
} from 'lucide-react';
import { 
  BASE_VALUES, 
  BRAND_MULTIPLIERS, 
  CONDITION_MULTIPLIERS, 
  computeLiveSVP, 
  computeFairness 
} from '../utils/calculator';
import { formatCurrency } from '../utils/formatCurrency';

const CATEGORIES = ['T-Shirt', 'Shirt', 'Jeans', 'Trousers', 'Jacket', 'Hoodie', 'Dress', 'Skirt', 'Shorts', 'Sweater', 'Shoes', 'Accessories', 'Other'];
const CONDITIONS = [
  { value: 'New', label: 'Mint 10/10 — Never worn with tags' },
  { value: 'Like New', label: 'Mint 9.5/10 — Worn once, pristine' },
  { value: 'Good', label: 'Good 8.5/10 — Light wear, no defects' },
  { value: 'Fair', label: 'Worn 7.0/10 — Vintage patina / visible wear' }
];

const POPULAR_BRANDS = [
  'Generic', 'Fabindia', 'Zara', 'H&M', 'Uniqlo', "Levi's", 'Nike', 'Adidas', 'Puma',
  'Carhartt', 'Khaadi', 'Aarong', 'Sabyasachi', 'Gucci', 'Prada'
];

const SwapCalculator = () => {
  // Piece A State
  const [pieceA, setPieceA] = useState({
    name: 'Your Item',
    category: 'Jacket',
    brand: "Arc'teryx",
    condition: 'Like New',
  });

  // Piece B State
  const [pieceB, setPieceB] = useState({
    name: 'Target Item',
    category: 'Shoes',
    brand: 'Salomon',
    condition: 'Good',
  });

  const svpA = computeLiveSVP(pieceA.category, pieceA.brand, pieceA.condition);
  const svpB = computeLiveSVP(pieceB.category, pieceB.brand, pieceB.condition);
  const fairness = computeFairness(svpA.totalSVP, svpB.totalSVP);

  const resetCalculator = () => {
    setPieceA({ name: 'Your Item', category: 'T-Shirt', brand: 'Nike', condition: 'Good' });
    setPieceB({ name: 'Target Item', category: 'Shirt', brand: 'Zara', condition: 'Like New' });
  };

  return (
    <div className="bg-[#08080d] text-white min-h-screen py-10 pb-32 bg-cyber-grid">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#c8ff00]">
              <Calculator size={14} />
              <span>DETERMINISTIC VALUATION MATRIX</span>
            </div>
            <h1 className="font-['Syne',sans-serif] font-bold text-3xl sm:text-4xl text-white tracking-tight">
              Swap Value Calculator &amp; Parity Engine
            </h1>
            <p className="text-zinc-400 font-sans text-xs sm:text-sm mt-1 max-w-2xl">
              Simulate any apparel trade across the Indian Subcontinent. Our valuation matrix computes fair INR (₹) Swap Value based on category index, atelier tier, and mint condition rating.
            </p>
          </div>

          <button
            onClick={resetCalculator}
            className="btn-secondary text-xs font-mono py-2.5 px-4 flex items-center gap-1.5 self-start md:self-auto"
          >
            <RotateCcw size={14} />
            <span>Reset Matrix</span>
          </button>
        </div>

        {/* ===================== FAIRNESS TELEMETRY BANNER ===================== */}
        <div className={`rounded-3xl p-6 sm:p-7 border mb-8 backdrop-blur-xl transition-all duration-300 shadow-[0_15px_40px_rgba(0,0,0,0.7)] ${
          fairness.status === 'excellent' 
            ? 'bg-[#c8ff00]/10 border-[#c8ff00]/40' 
            : fairness.status === 'good'
            ? 'bg-emerald-500/10 border-emerald-500/30'
            : fairness.status === 'moderate'
            ? 'bg-amber-500/10 border-amber-500/30'
            : 'bg-red-500/10 border-red-500/30'
        }`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 border ${
                fairness.status === 'excellent' 
                  ? 'bg-[#c8ff00] text-black border-[#c8ff00]' 
                  : fairness.status === 'good'
                  ? 'bg-emerald-400 text-black border-emerald-400'
                  : fairness.status === 'moderate'
                  ? 'bg-amber-400 text-black border-amber-400'
                  : 'bg-red-400 text-black border-red-400'
              }`}>
                <Scale size={28} />
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-zinc-400">
                    TRADE FAIRNESS INDEX
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                    fairness.status === 'excellent' || fairness.status === 'good'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}>
                    {fairness.percentage}% Delta
                  </span>
                </div>
                <h2 className="font-['Syne',sans-serif] font-bold text-2xl text-white">
                  {fairness.label}
                </h2>
                <p className="text-zinc-300 font-mono text-xs mt-0.5">
                  Difference: {formatCurrency(fairness.difference)} ({fairness.percentage}% variance between offers)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6 flex-shrink-0">
              <div className="text-right">
                <span className="text-[10px] font-mono text-zinc-400 uppercase block">Trade Parity Status</span>
                <span className="font-mono text-base font-bold text-white flex items-center justify-end gap-1.5 mt-0.5">
                  {fairness.status === 'excellent' || fairness.status === 'good' ? (
                    <>
                      <CheckCircle2 size={16} className="text-[#c8ff00]" /> 100% Recommended Swap
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={16} className="text-amber-400" /> Negotiation Advised
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== SIDE-BY-SIDE CALCULATOR CARDS ===================== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          
          {/* PIECE A CONTAINER */}
          <div className="bg-[#0e0e16]/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#c8ff00]" />
                <h3 className="font-['Syne',sans-serif] font-bold text-lg text-white">PIECE ALPHA (OFFERED)</h3>
              </div>
              <div className="bg-[#141420] border border-white/10 px-3 py-1 rounded-full font-mono text-xs font-bold text-[#c8ff00]">
                {formatCurrency(svpA.totalSVP)}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Item Title / Label</label>
                <input
                  type="text"
                  value={pieceA.name}
                  onChange={(e) => setPieceA({ ...pieceA, name: e.target.value })}
                  className="input-field text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Category</label>
                  <select
                    value={pieceA.category}
                    onChange={(e) => setPieceA({ ...pieceA, category: e.target.value })}
                    className="input-field text-xs cursor-pointer"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Brand Atelier</label>
                  <input
                    type="text"
                    value={pieceA.brand}
                    onChange={(e) => setPieceA({ ...pieceA, brand: e.target.value })}
                    className="input-field text-xs"
                    placeholder="Brand name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Condition Rating</label>
                <select
                  value={pieceA.condition}
                  onChange={(e) => setPieceA({ ...pieceA, condition: e.target.value })}
                  className="input-field text-xs cursor-pointer"
                >
                  {CONDITIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>

              {/* Quick Brand Pills */}
              <div className="pt-2">
                <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1.5">Quick Brand Presets:</span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_BRANDS.slice(0, 7).map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setPieceA({ ...pieceA, brand: b })}
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-md border transition-all ${
                        pieceA.brand.toLowerCase() === b.toLowerCase()
                          ? 'bg-[#c8ff00] text-black font-bold border-[#c8ff00]'
                          : 'bg-[#151522] border-white/5 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Telemetry Breakdown Box */}
              <div className="mt-4 p-4 rounded-2xl bg-[#141420] border border-white/5 font-mono text-xs space-y-1.5">
                <div className="flex justify-between text-zinc-400">
                  <span>Base Garment Value (INR):</span>
                  <span className="text-white font-bold">{formatCurrency(svpA.base)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Brand Multiplier ({svpA.tier}):</span>
                  <span className="text-[#c8ff00] font-bold">× {svpA.brandMultiplier}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Condition Rating Multiplier:</span>
                  <span className="text-white font-bold">× {svpA.conditionMultiplier}</span>
                </div>
                <div className="pt-2 border-t border-white/5 flex justify-between font-bold text-sm">
                  <span className="text-white">Assigned Swap Value:</span>
                  <span className="text-[#c8ff00]">{formatCurrency(svpA.totalSVP)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* PIECE B CONTAINER */}
          <div className="bg-[#0e0e16]/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <h3 className="font-['Syne',sans-serif] font-bold text-lg text-white">PIECE BETA (REQUESTED)</h3>
              </div>
              <div className="bg-[#141420] border border-white/10 px-3 py-1 rounded-full font-mono text-xs font-bold text-cyan-400">
                {formatCurrency(svpB.totalSVP)}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Item Title / Label</label>
                <input
                  type="text"
                  value={pieceB.name}
                  onChange={(e) => setPieceB({ ...pieceB, name: e.target.value })}
                  className="input-field text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Category</label>
                  <select
                    value={pieceB.category}
                    onChange={(e) => setPieceB({ ...pieceB, category: e.target.value })}
                    className="input-field text-xs cursor-pointer"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Brand Atelier</label>
                  <input
                    type="text"
                    value={pieceB.brand}
                    onChange={(e) => setPieceB({ ...pieceB, brand: e.target.value })}
                    className="input-field text-xs"
                    placeholder="Brand name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Condition Rating</label>
                <select
                  value={pieceB.condition}
                  onChange={(e) => setPieceB({ ...pieceB, condition: e.target.value })}
                  className="input-field text-xs cursor-pointer"
                >
                  {CONDITIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>

              {/* Quick Brand Presets */}
              <div className="pt-2">
                <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1.5">Quick Brand Presets:</span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_BRANDS.slice(7, 14).map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setPieceB({ ...pieceB, brand: b })}
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-md border transition-all ${
                        pieceB.brand.toLowerCase() === b.toLowerCase()
                          ? 'bg-cyan-400 text-black font-bold border-cyan-400'
                          : 'bg-[#151522] border-white/5 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Telemetry Breakdown Box */}
              <div className="mt-4 p-4 rounded-2xl bg-[#141420] border border-white/5 font-mono text-xs space-y-1.5">
                <div className="flex justify-between text-zinc-400">
                  <span>Base Garment Value (INR):</span>
                  <span className="text-white font-bold">{formatCurrency(svpB.base)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Brand Multiplier ({svpB.tier}):</span>
                  <span className="text-cyan-400 font-bold">× {svpB.brandMultiplier}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Condition Rating Multiplier:</span>
                  <span className="text-white font-bold">× {svpB.conditionMultiplier}</span>
                </div>
                <div className="pt-2 border-t border-white/5 flex justify-between font-bold text-sm">
                  <span className="text-white">Assigned Swap Value:</span>
                  <span className="text-cyan-400">{formatCurrency(svpB.totalSVP)}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Action Links */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/listings"
            className="btn-primary text-xs font-mono font-bold px-7 py-3 rounded-full"
          >
            Explore Available Fits on Grid
          </Link>
          <Link
            to="/listings/create"
            className="btn-secondary text-xs font-mono py-3 px-6 rounded-full"
          >
            Initialize Piece with Calculated SVP
          </Link>
        </div>

      </div>
    </div>
  );
};

export default SwapCalculator;
