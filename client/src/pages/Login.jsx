import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, Loader2, Zap } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';
  const targetDestination = from && from !== '/login' ? from : '/dashboard';

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await login(email.trim().toLowerCase(), password);
      const userRole = res?.data?.user?.role;
      if (userRole === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate(targetDestination, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication rejected by network node');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#08080d] bg-cyber-grid pb-28">
      <div className="max-w-md w-full space-y-6 bg-[#0e0e16]/90 backdrop-blur-2xl p-8 sm:p-10 rounded-3xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        <div>
          <div className="mx-auto w-12 h-12 bg-[#c8ff00] text-black flex items-center justify-center rounded-2xl mb-4 shadow-[0_0_20px_rgba(200,255,0,0.3)]">
            <Zap size={22} fill="black" />
          </div>
          <h2 className="text-center font-['Syne',sans-serif] text-3xl font-extrabold tracking-tight text-white uppercase">
            Access The Grid
          </h2>
          <p className="mt-2 text-center text-xs font-mono text-zinc-400">
            Unregistered node?{' '}
            <Link to="/register" className="text-[#c8ff00] hover:underline font-bold">
              Join the barter network
            </Link>
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 text-red-400 p-3.5 rounded-2xl text-xs font-mono border border-red-500/30 flex items-center justify-center">
            {error}
          </div>
        )}

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Grid Identifier (Email)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10 text-xs"
                  placeholder="swapper@aetherswap.grid"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Passkey</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <Lock size={16} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10 text-xs"
                  placeholder="••••••••••••"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-primary font-mono text-xs font-bold py-3.5 rounded-full shadow-[0_0_20px_rgba(200,255,0,0.25)] flex items-center justify-center mt-6"
          >
            {isLoading ? <Loader2 className="animate-spin" size={16} /> : 'Authenticate & Enter'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
