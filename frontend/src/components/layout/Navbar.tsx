import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, LayoutGrid, Activity, CalendarDays } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';
import { NotificationBell } from './NotificationBell';
import { ThemeToggle } from '../ui/ThemeToggle';

export function Navbar() {
  const { isStaff, isAdmin, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    ...(isAdmin ? [{ name: 'Requests', path: '/admin', icon: Activity }] : []),
    ...(isStaff && !isAdmin ? [{ name: 'Staff Dashboard', path: '/staff', icon: LayoutGrid }] : []),
    ...(!isStaff && !isAdmin ? [{ name: 'Dashboard', path: '/', icon: LayoutGrid }] : []),
    ...(!isAdmin ? [{ name: 'My Requests', path: '/sessions', icon: CalendarDays }] : []),
  ];

  return (
    <>
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl transition-colors">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to={isAdmin ? '/admin' : isStaff ? '/staff' : '/'} className="flex items-center gap-2 md:gap-3 transition-colors group">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300">
              <BrandLogo className="w-8 h-8" animated={false} />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white transition-colors">Lab Provedio</span>
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Booking & Assets</span>
            </div>
          </Link>
          {isAdmin ? (
            <span className="ml-2 text-[10px] bg-slate-900 text-white px-2 py-0.5 rounded-full font-bold tracking-widest uppercase shadow-sm">
              Admin
            </span>
          ) : isStaff ? (
            <span className="ml-2 text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold tracking-widest uppercase border border-emerald-200">
              Staff
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/50 dark:bg-slate-900/50 p-1 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={cn(
                    "relative px-4 py-2 text-sm font-medium rounded-lg flex items-center gap-2 transition-colors",
                    isActive ? "text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute inset-0 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200/50 dark:border-slate-700"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <item.icon size={16} className={cn("transition-colors", isActive ? "text-brand-600" : "text-slate-400")} />
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </nav>

            <ThemeToggle />
            <NotificationBell />

            <button
              onClick={logout}
              className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-rose-600 transition-colors p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
      </div>
    </header>
      
      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 z-50 px-6 py-2 flex justify-between items-center pb-safe transition-colors">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center p-2 rounded-lg transition-colors w-16",
                isActive ? "text-brand-600" : "text-slate-500 hover:text-slate-900"
              )}
            >
              <div className={cn("p-1.5 rounded-full mb-1 transition-colors", isActive ? "bg-brand-50 dark:bg-brand-950/50" : "")}>
                <item.icon size={20} className={cn("transition-colors", isActive ? "text-brand-600" : "text-slate-400")} />
              </div>
              <span className={cn("text-[10px] font-bold tracking-tight", isActive ? "text-brand-700" : "text-slate-500")}>
                {item.name === 'My Requests' ? 'Requests' : item.name.replace(' Portal', '')}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
