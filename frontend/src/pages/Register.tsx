import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Key, Shield, AlertTriangle, User, Mail, BadgeCheck } from 'lucide-react';
import api from '../utils/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { motion } from 'framer-motion';

export function Register() {
  const [universityId, setUniversityId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'STAFF'>('STUDENT');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/auth/register', { universityId, name, email, password, role });
      login(res.data.token, res.data.userId, res.data.name, res.data.universityId, res.data.role, res.data.isStaff);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 p-4 relative overflow-hidden">
      {/* Decorative background blur */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="shadow-2xl border-white/40">
          <CardHeader className="space-y-3 pb-6 pt-8 items-center text-center">
            <div className="bg-brand-900 text-white p-4 rounded-2xl mb-2 shadow-lg shadow-brand-900/20">
              <Shield size={32} />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-brand-950">Lab Provedio</CardTitle>
            <CardDescription className="text-base text-slate-500">Create your account</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-rose-50 text-rose-700 p-4 rounded-xl text-sm font-medium mb-6 flex items-start gap-3 border border-rose-100"
              >
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-4 mb-2">
                 <button 
                   type="button" 
                   onClick={() => setRole('STUDENT')}
                   className={`p-2 border rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${role === 'STUDENT' ? 'bg-brand-50 border-brand-300 text-brand-700' : 'border-slate-200 text-slate-400 hover:bg-slate-50'}`}
                 >
                    Student
                 </button>
                 <button 
                   type="button"
                   onClick={() => setRole('STAFF')}
                   className={`p-2 border rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${role === 'STAFF' ? 'bg-brand-50 border-brand-300 text-brand-700' : 'border-slate-200 text-slate-400 hover:bg-slate-50'}`}
                 >
                    Staff
                 </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Full Name</label>
                <Input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  icon={<BadgeCheck size={18} />}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">University ID</label>
                <Input
                  type="text"
                  required
                  value={universityId}
                  onChange={e => setUniversityId(e.target.value)}
                  placeholder="e.g. B032110000 or STAFF-001"
                  icon={<User size={18} />}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. john@university.edu.my"
                  icon={<Mail size={18} />}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Password</label>
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  icon={<Key size={18} />}
                />
              </div>
              <Button type="submit" className="w-full h-12 text-base mt-4 bg-brand-600 hover:bg-brand-700 text-white" isLoading={loading}>
                Create Account
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col justify-center pb-8 pt-2 gap-4">
            <p className="text-sm text-slate-500 text-center">
              Already have an account? <button type="button" onClick={() => navigate('/login')} className="font-bold text-brand-600 hover:underline">Log in</button>
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
