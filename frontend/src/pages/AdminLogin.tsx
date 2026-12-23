import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, Loader2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

export function AdminLogin() {
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const formData = new FormData(e.currentTarget);
      const submittedAdminId = String(formData.get('adminId') ?? adminId).trim();
      const submittedPassword = String(formData.get('password') ?? password);

      const res = await api.post('/api/auth/login', {
        adminId: submittedAdminId,
        password: submittedPassword,
        isAdminLogin: true,
      });
      if (res.data.role === 'SUPER_ADMIN') {
        login(res.data.token, res.data.userId, res.data.universityId, res.data.role, res.data.isStaff, true);
        navigate('/admin', { replace: true });
      } else {
        setError('Access Denied. You are not an administrator.');
      }
    } catch (err: any) {
      if (!err.response) {
        setError(err.message || 'Unable to reach the server. Please check your connection and try again.');
      } else {
        setError(err.response?.data?.message || err.response?.data?.error || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between bg-slate-50 dark:bg-[#0a0a0a] overflow-y-auto font-sans p-6 sm:p-12 transition-colors duration-300">
      
      <img 
        src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=2000" 
        alt="Lab Provedio Admin" 
        className="fixed inset-0 w-full h-full object-cover opacity-10 dark:opacity-40 mix-blend-multiply dark:mix-blend-overlay transition-opacity duration-300 pointer-events-none" 
      />
      <div className="fixed inset-0 bg-gradient-to-b from-slate-50/80 to-slate-50/90 dark:from-[#0a0a0a]/80 dark:to-[#0a0a0a]/90 pointer-events-none transition-colors duration-300" />
      <div className="fixed top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-500/10 via-transparent to-transparent pointer-events-none" />

      <div className="w-full flex justify-start relative z-40 mb-6">
        <Link 
          to="/login"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-colors backdrop-blur-md border border-slate-300 dark:border-white/10"
        >
          <ArrowLeft size={16} />
          Back to Portal
        </Link>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-[420px] p-8 rounded-2xl bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-2xl relative z-10 my-auto transition-colors duration-300"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="mb-4">
            <BrandLogo className="w-12 h-12" animated={false} />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white mb-1.5 transition-colors">
            Admin Access
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm text-center transition-colors">
            Restricted area. Command center access.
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
              id="adminId"
              name="adminId"
              required
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="username"
              spellCheck={false}
              value={adminId}
              onChange={e => setAdminId(e.target.value)}
              placeholder=" "
              className="block px-4 pb-2.5 pt-5 w-full text-sm text-slate-900 dark:text-white bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-orange-500 peer transition-colors"
            />
            <label 
              htmlFor="adminId" 
              className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-3.5 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:text-orange-500 dark:peer-focus:text-orange-400 transition-colors"
            >
              Admin ID
            </label>
          </div>

          <div className="relative mt-5">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              required
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="current-password"
              spellCheck={false}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder=" "
              className="block px-4 pb-2.5 pt-5 w-full text-sm text-slate-900 dark:text-white bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-orange-500 peer transition-colors"
            />
            <label 
              htmlFor="password" 
              className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-3.5 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:text-orange-500 dark:peer-focus:text-orange-400 transition-colors"
            >
              Master Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white rounded-xl font-medium text-[14px] transition-all transform hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(234,88,12,0.5)] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none mt-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              "Authorize Access"
            )}
          </button>
        </form>

      </motion.div>
      
      <p className="mt-6 text-[11px] font-medium text-slate-500 dark:text-slate-600 tracking-widest uppercase z-20 transition-colors">
        Authorized Personnel Only
      </p>

    </div>
  );
}
