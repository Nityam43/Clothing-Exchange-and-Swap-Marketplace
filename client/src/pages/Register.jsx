import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, MapPin, Loader2, LocateFixed, CheckCircle2, Zap } from 'lucide-react';
import { detectLocation as detectCurrentLocation } from '../utils/locationService';
import { SUBCONTINENT_COUNTRY_NAMES, normalizeCountryName } from '../utils/subcontinent';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    city: '',
    state: '',
    country: 'India'
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [locationDetected, setLocationDetected] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const detectLocation = async () => {
    setDetectingLocation(true);
    try {
      const loc = await detectCurrentLocation();
      if (loc && loc.city) {
        setFormData(prev => ({
          ...prev,
          city: loc.city,
          state: loc.state || '',
          country: normalizeCountryName(loc.country) || 'India'
        }));
        setLocationDetected(true);
      }
    } catch (err) {
      console.warn('Location auto-detect failed:', err.message);
    } finally {
      setDetectingLocation(false);
    }
  };

  useEffect(() => {
    detectLocation();
  }, []);

  const handleChange = (e) => {
    if (e.target.name === 'city' || e.target.name === 'state') {
      setLocationDetected(false);
    }
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Passkeys do not match');
    }

    setIsLoading(true);

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        city: formData.city,
        state: formData.state,
        country: formData.country
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register node');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#08080d] bg-cyber-grid pb-28">
      <div className="max-w-md w-full space-y-6 bg-[#0e0e16] p-8 sm:p-10 rounded-3xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        <div>
          <div className="mx-auto w-12 h-12 bg-[#c8ff00] text-black flex items-center justify-center rounded-2xl mb-4 shadow-[0_0_20px_rgba(200,255,0,0.3)]">
            <Zap size={22} fill="black" />
          </div>
          <h2 className="text-center font-['Syne',sans-serif] text-3xl font-extrabold tracking-tight text-white uppercase">
            Initialize Swapper Node
          </h2>
          <p className="mt-2 text-center text-xs font-mono text-zinc-400">
            Already verified on the grid?{' '}
            <Link to="/login" className="text-[#c8ff00] hover:underline font-bold">
              Sign in to node
            </Link>
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 text-red-400 p-3.5 rounded-2xl text-xs font-mono border border-red-500/30 flex items-center justify-center">
            {error}
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Swapper Handle / Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <User size={16} />
              </div>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="input-field pl-10 text-xs"
                placeholder="Ishaan Vaghela"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Grid Identifier (Email)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <Mail size={16} />
              </div>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="input-field pl-10 text-xs"
                placeholder="you@aetherswap.grid"
              />
            </div>
          </div>

          {/* Location Detection Section */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-mono uppercase text-zinc-400">City</label>
                {detectingLocation && (
                  <span className="text-[10px] font-mono text-[#c8ff00] flex items-center gap-0.5">
                    <Loader2 size={10} className="animate-spin" /> Detecting...
                  </span>
                )}
                {locationDetected && !detectingLocation && (
                  <span className="text-[10px] font-mono text-[#c8ff00] flex items-center gap-0.5" title="Detected via IP Telemetry">
                    <CheckCircle2 size={10} /> Auto-detected
                  </span>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <MapPin size={15} />
                </div>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleChange}
                  className="input-field pl-9 text-xs"
                  placeholder="e.g. Mumbai, Delhi, Bengaluru"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-mono uppercase text-zinc-400">State / Region</label>
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={detectingLocation}
                  className="text-[10px] font-mono text-zinc-400 hover:text-[#c8ff00] flex items-center gap-0.5"
                >
                  <LocateFixed size={10} /> Refresh
                </button>
              </div>
              <input
                type="text"
                name="state"
                required
                value={formData.state}
                onChange={handleChange}
                className="input-field text-xs"
                placeholder="Maharashtra"
              />
            </div>
          </div>

          {/* Indian Subcontinent Region Selector */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-mono uppercase text-zinc-400">Country (Indian Subcontinent Only)</label>
              <span className="text-[10px] font-mono text-[#c8ff00]">INR ₹ Network</span>
            </div>
            <select
              name="country"
              required
              value={formData.country}
              onChange={handleChange}
              className="input-field text-xs cursor-pointer"
            >
              {SUBCONTINENT_COUNTRY_NAMES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Passkey</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <Lock size={16} />
              </div>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="input-field pl-10 text-xs"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Confirm Passkey</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <Lock size={16} />
              </div>
              <input
                type="password"
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="input-field pl-10 text-xs"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-primary font-mono text-xs font-bold py-3.5 rounded-full shadow-[0_0_20px_rgba(200,255,0,0.25)] flex items-center justify-center mt-6"
          >
            {isLoading ? <Loader2 className="animate-spin" size={16} /> : 'Register Swapper Node'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
