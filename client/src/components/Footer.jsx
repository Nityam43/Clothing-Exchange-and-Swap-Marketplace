import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Radio, Globe, Shield, Terminal } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#060609] border-t border-white/10 text-zinc-400 font-mono text-xs pb-24 sm:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          
          {/* Brand & Manifesto */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4 group">
              <div className="w-7 h-7 rounded-md bg-[#c8ff00] text-[#08080d] flex items-center justify-center font-black shadow-[0_0_15px_rgba(200,255,0,0.3)]">
                <Zap size={15} fill="#08080d" strokeWidth={0} />
              </div>
              <span className="font-mono font-black tracking-wider text-white text-base">
                AETHER<span className="text-zinc-600">//</span>SWAP
              </span>
            </Link>
            <p className="text-zinc-400 text-xs leading-relaxed font-sans mb-4">
              The Indian Subcontinent barter grid for conscious wardrobes. Matching Swap Value Points (₹ INR) across South Asia without financial extraction.
            </p>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#c8ff00]/10 border border-[#c8ff00]/30 text-[#c8ff00] text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c8ff00] animate-pulse"></span>
              INDIAN SUBCONTINENT // INR ₹
            </div>
          </div>

          {/* Grid Navigation */}
          <div>
            <h4 className="text-white font-mono uppercase tracking-wider text-xs mb-3 text-[#c8ff00]">Network</h4>
            <ul className="space-y-2 font-sans text-xs">
              <li><Link to="/listings" className="text-zinc-400 hover:text-white transition-colors">The Swap Grid</Link></li>
              <li><Link to="/listings/create" className="text-zinc-400 hover:text-white transition-colors">Initialize Piece Listing</Link></li>
              <li><Link to="/dashboard" className="text-zinc-400 hover:text-white transition-colors">Control Node & Fits</Link></li>
              <li><span className="text-zinc-500">Hyper-Local Proximity Radar</span></li>
            </ul>
          </div>

          {/* Protocols */}
          <div>
            <h4 className="text-white font-mono uppercase tracking-wider text-xs mb-3 text-[#c8ff00]">Protocol</h4>
            <ul className="space-y-2 font-sans text-xs">
              <li><span className="text-zinc-400">SVP Valuation Engine</span></li>
              <li><span className="text-zinc-400">Fair Trade Parity Index</span></li>
              <li><span className="text-zinc-400">P2P Courier Verification</span></li>
              <li><span className="text-zinc-400">Zero Textile Waste Goal</span></li>
            </ul>
          </div>

          {/* Node Status */}
          <div>
            <h4 className="text-white font-mono uppercase tracking-wider text-xs mb-3 text-[#c8ff00]">Aether Status</h4>
            <div className="bg-[#0e0e14] border border-white/10 rounded-xl p-3 space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Grid Connectivity</span>
                <span className="text-[#c8ff00] flex items-center gap-1 font-semibold">
                  <Radio size={11} className="animate-pulse" /> 100% ONLINE
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Region Coverage</span>
                <span className="text-zinc-300">South Asia (INR ₹)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Protocol Version</span>
                <span className="text-zinc-300">v2.4.0-GRID</span>
              </div>
            </div>
          </div>

        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-zinc-500 text-[11px] gap-2">
          <p>&copy; {new Date().getFullYear()} AETHER//SWAP · Decentralized Wardrobe Barter.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-zinc-400 cursor-pointer">Privacy Matrix</span>
            <span className="hover:text-zinc-400 cursor-pointer">Terms of Barter</span>
            <span className="text-[#c8ff00]">zero.waste.fashion</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
