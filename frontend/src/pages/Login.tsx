import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SplashScreen } from '../components/ui/SplashScreen';
import { LoginForm } from '../components/auth/LoginForm';
import { BrandLogo } from '../components/ui/BrandLogo';

export function Login() {
  const [showSplash, setShowSplash] = useState(true);
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-between bg-slate-50 dark:bg-[#0a0a0a] overflow-hidden font-sans p-6 sm:p-12 transition-colors duration-300">
      
      <img 
        src="/login-bg.png" 
        alt="Lab Provedio Platform" 
        className="absolute inset-0 w-full h-full object-cover opacity-20 dark:opacity-80 mix-blend-multiply dark:mix-blend-normal transition-opacity duration-300" 
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50/40 to-slate-50 dark:from-[#0a0a0a]/40 dark:to-[#0a0a0a] pointer-events-none transition-colors duration-300" />
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-500/10 via-transparent to-transparent pointer-events-none" />

      <button
        type="button"
        onClick={() => navigate('/admin-login')}
        className="absolute top-6 right-6 md:top-8 md:right-8 z-40 flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-colors backdrop-blur-md border border-slate-300 dark:border-white/10 group"
      >
        <BrandLogo className="w-4 h-4" animated={false} />
        Admin Portal
      </button>

      <div className="w-full flex-1 flex items-center justify-center relative z-10 min-h-[480px]">
        {showSplash ? (
          <SplashScreen onComplete={() => setShowSplash(false)} />
        ) : (
          <LoginForm />
        )}
      </div>

      {!showSplash && (
        <div className="w-full flex flex-col items-center justify-center gap-3 z-20 mt-auto">
          <p className="text-[12px] text-slate-500 text-center transition-colors">
            Having trouble logging in? <a href="mailto:support@labprovedio.edu" className="font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:underline transition-colors">Contact Lab Admin</a>
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-500 font-medium uppercase tracking-wider transition-colors">
            <a href="#" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">Privacy Policy</a>
            <span>&bull;</span>
            <a href="#" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">Terms of Service</a>
          </div>
        </div>
      )}

    </div>
  );
}
