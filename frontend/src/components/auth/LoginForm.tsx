import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, Loader2, Fingerprint, Eye, EyeOff } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import api from '../../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

export function LoginForm() {
  const [universityId, setUniversityId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', { universityId, password, isAdminLogin: false });
      login(res.data.token, res.data.userId, res.data.universityId, res.data.role, res.data.isStaff, false);
      
      if (res.data.role === 'SUPER_ADMIN') {
        navigate('/admin');
      } else if (res.data.isStaff) {
        navigate('/staff');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeyLogin = () => {
    setError('Passkey authentication is not configured for this device yet.');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full max-w-[420px] p-8 rounded-2xl bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-2xl relative z-10 transition-colors duration-300"
    >
      <div className="flex flex-col items-center mb-8">
        <div className="mb-4">
          <BrandLogo className="w-12 h-12" animated={false} />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white mb-1.5 transition-colors">
          Welcome Back
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm text-center transition-colors">
          Enter your university credentials to continue to Lab Provedio.
        </p>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-lg flex items-start gap-3">
              <AlertTriangle size={16} className="text-red-400 mt-0.5 shrink-0" />
              <p className="text-sm font-medium text-red-300 leading-relaxed">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleLogin} className="space-y-5">
        <div className="relative">
          <input
            type="text"
            id="universityId"
            required
            value={universityId}
            onChange={e => setUniversityId(e.target.value)}
            placeholder=" "
            className="block px-4 pb-2.5 pt-5 w-full text-sm text-slate-900 dark:text-white bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-orange-500 peer transition-colors"
          />
          <label 
            htmlFor="universityId" 
            className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-3.5 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:text-orange-500 dark:peer-focus:text-orange-400 transition-colors"
          >
            University ID
          </label>
        </div>

        <div className="relative mt-5">
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder=" "
            className="block px-4 pb-2.5 pt-5 w-full text-sm text-slate-900 dark:text-white bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-orange-500 peer transition-colors"
          />
          <label 
            htmlFor="password" 
            className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-3.5 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:text-orange-500 dark:peer-focus:text-orange-400 transition-colors"
          >
            Password
          </label>
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="flex items-center justify-between pt-1 pb-2">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative flex items-center justify-center w-4 h-4">
              <input type="checkbox" defaultChecked className="peer appearance-none w-4 h-4 border border-slate-300 dark:border-white/20 rounded bg-slate-100 dark:bg-white/5 checked:bg-orange-500 checked:border-orange-500 cursor-pointer transition-colors" />
              <svg className="absolute w-3 h-3 pointer-events-none hidden peer-checked:block text-white" viewBox="0 0 17 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 5.5L6 10.5L16 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span className="text-[13px] text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors">Remember device</span>
          </label>
          <a href="#" className="text-[13px] font-medium text-orange-400 hover:text-orange-300 hover:underline transition-colors">Forgot password?</a>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white rounded-xl font-medium text-[14px] transition-all transform hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(234,88,12,0.5)] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            "Sign In"
          )}
        </button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200 dark:border-white/10 transition-colors"></div>
        </div>
        <div className="relative flex justify-center text-[11px]">
          <span className="px-3 bg-white dark:bg-[#0a0a0a] text-slate-500 uppercase tracking-wider font-medium transition-colors">Or</span>
        </div>
      </div>

      <div className="space-y-3">
        <button 
          type="button"
          onClick={handlePasskeyLogin}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-xl font-medium text-[13px] transition-colors"
        >
          <Fingerprint size={16} className="text-slate-400" />
          Sign in with Passkey
        </button>
        <button 
          type="button"
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-xl font-medium text-[13px] transition-colors"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/><path fill="none" d="M1 1h22v22H1z"/></svg>
          Google Workspace
        </button>
      </div>

      <p className="text-center mt-6 text-[13px] text-slate-500 dark:text-slate-400 transition-colors">
        Don't have an account?{' '}
        <button onClick={() => navigate('/signup')} className="font-medium text-slate-900 dark:text-white hover:text-orange-500 dark:hover:text-orange-400 transition-colors hover:underline">
          Sign up
        </button>
      </p>

    </motion.div>
  );
}
