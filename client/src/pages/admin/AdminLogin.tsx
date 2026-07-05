import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle, Eye, EyeOff, ShieldCheck, ArrowRight } from 'lucide-react';
import { useBrandStore } from '../../store/brandStore';

export default function AdminLogin() {
  const { token, setToken } = useBrandStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    if (token) navigate('/admin/dashboard');
  }, [token, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (email === 'admin@knmdoors-tec.dz' && password === 'admin123') {
        setToken('mock-admin-token');
        navigate('/admin/dashboard');
        return;
      }
      setError('Invalid email or password.');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 font-sans">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl tracking-tight text-primary uppercase font-semibold">
            KNM DOORS-TEC
          </h1>
          <p className="text-xs text-on-surface-variant uppercase tracking-widest mt-1">Administrative Portal | KNM Doors-Tec</p>
        </div>

        <div className="bg-surface-bright keyline p-8">
          {error && (
            <div className="bg-error-container border border-error/20 text-error text-xs p-3 mb-4 flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-sans text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@knmdoors-tec.dz"
                  className="w-full bg-surface-container border-b-2 border-surface-container-high pl-10 pr-4 py-2.5 text-sm text-primary focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label className="block font-sans text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface-container border-b-2 border-surface-container-high pl-10 pr-10 py-2.5 text-sm text-primary focus:outline-none focus:border-accent"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="text-right mt-1">
                <button type="button" className="text-xs text-accent hover:text-primary transition-colors font-semibold">Forgot?</button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-accent w-4 h-4"
              />
              <label htmlFor="remember" className="text-xs text-on-surface-variant font-medium">Remember this device for 30 days</label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 bg-primary text-on-primary py-3 uppercase tracking-widest text-xs font-bold hover:bg-accent hover:text-primary transition-all duration-300 flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              {!loading && <ArrowRight size={14} />}
            </button>
          </form>

          <div className="mt-6 pt-4 keyline border-b-0 flex items-center gap-2 text-on-surface-variant">
            <ShieldCheck size={14} />
            <span className="text-[10px] uppercase tracking-wider font-semibold">End-to-End Encrypted Session</span>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-6 text-xs text-on-surface-variant">
          <span className="hover:text-accent cursor-pointer transition-colors">System Status</span>
          <span className="hover:text-accent cursor-pointer transition-colors">Support</span>
          <span className="hover:text-accent cursor-pointer transition-colors">Legal</span>
        </div>

        <p className="text-center mt-4 text-[10px] text-on-surface-variant/60 uppercase tracking-wider">
          © 2024 KNM Doors-Tec. Restricted Access.
        </p>
      </div>
    </div>
  );
}
