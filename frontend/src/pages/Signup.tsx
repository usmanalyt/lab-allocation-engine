import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Key, AlertTriangle, User, Mail, BadgeCheck, Loader2, ArrowLeft } from 'lucide-react';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { BrandLogo } from '../components/ui/BrandLogo';

export function Signup() {
  const [universityId, setUniversityId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'STAFF'>('STUDENT');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/auth/register', { universityId, name, email, password, role });
      login(res.data.token, res.data.userId, res.data.universityId, res.data.role, res.data.isStaff, false);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 dark:bg-[#0a0a0a] overflow-hidden font-sans p-6 sm:p-12 transition-colors duration-300">
      
      <img 
        src="/login-bg.png" 
        alt="Lab Provedio Platform" 
        className="absolute inset-0 w-full h-full object-cover opacity-20 dark:opacity-80 mix-blend-multiply dark:mix-blend-normal transition-opacity duration-300" 
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50/40 to-slate-50 dark:from-[#0a0a0a]/40 dark:to-[#0a0a0a] pointer-events-none transition-colors duration-300" />
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-500/10 via-transparent to-transparent pointer-events-none" />

      <Link 
        to="/login"
        className="absolute top-6 left-6 md:top-8 md:left-8 z-40 flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-colors backdrop-blur-md border border-slate-300 dark:border-white/10"
      >
        <ArrowLeft size={16} />
        Back to Portal
      </Link>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-[420px] p-8 rounded-2xl bg-white/90 dark:bg-[#0a0a0a]/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-2xl relative z-10 my-auto transition-colors duration-300"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="mb-4">
            <BrandLogo className="w-12 h-12" animated={false} />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white mb-1.5 transition-colors">
            Create Account
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm text-center transition-colors">
            Register to access Lab Provedio.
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

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="grid grid-cols-2 gap-4 mb-2">
            <button 
              type="button" 
              onClick={() => setRole('STUDENT')}
              className={`p-2 border rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${role === 'STUDENT' ? 'bg-orange-500/10 border-orange-500/50 text-orange-600 dark:text-orange-400' : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'}`}
            >
              Student
            </button>
            <button 
              type="button"
              onClick={() => setRole('STAFF')}
              className={`p-2 border rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${role === 'STAFF' ? 'bg-orange-500/10 border-orange-500/50 text-orange-600 dark:text-orange-400' : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'}`}
            >
              Staff
            </button>
          </div>

          <div className="relative">
            <input
              type="text"
              id="name"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder=" "
              className="block px-4 pb-2.5 pt-5 w-full text-sm text-slate-900 dark:text-white bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-orange-500 peer transition-colors"
            />
            <label 
              htmlFor="name" 
              className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-3.5 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:text-orange-500 dark:peer-focus:text-orange-400 transition-colors"
            >
              Full Name
            </label>
            <BadgeCheck size={16} className="absolute inset-y-0 right-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
          </div>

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
            <User size={16} className="absolute inset-y-0 right-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
          </div>

          <div className="relative">
            <input
              type="email"
              id="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder=" "
              className="block px-4 pb-2.5 pt-5 w-full text-sm text-slate-900 dark:text-white bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-orange-500 peer transition-colors"
            />
            <label 
              htmlFor="email" 
              className="absolute text-sm text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-3.5 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:text-orange-500 dark:peer-focus:text-orange-400 transition-colors"
            >
              Email Address
            </label>
            <Mail size={16} className="absolute inset-y-0 right-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
          </div>

          <div className="relative">
            <input
              type="password"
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
            <Key size={16} className="absolute inset-y-0 right-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white rounded-xl font-medium text-[14px] transition-all transform hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(234,88,12,0.5)] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none mt-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="text-center mt-6 text-[13px] text-slate-500 dark:text-slate-400 transition-colors">
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} className="font-medium text-slate-900 dark:text-white hover:text-orange-500 dark:hover:text-orange-400 transition-colors hover:underline">
            Log in
          </button>
        </p>
      </motion.div>
    </div>
  );
}
