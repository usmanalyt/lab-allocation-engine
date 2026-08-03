import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrandLogo } from './BrandLogo';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [stage, setStage] = useState<'drawing' | 'burst' | 'reveal'>('drawing');
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer1 = setTimeout(() => setStage('burst'), 2000);
    const timer2 = setTimeout(() => setStage('reveal'), 2500);
    const timer3 = setTimeout(() => setIsVisible(false), 4000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50 dark:bg-[#0a0a0a] overflow-hidden transition-colors duration-300"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
        >
          {/* Subtle geometric overlay background */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800/20 via-transparent to-transparent pointer-events-none" />
          <div className="absolute inset-0 opacity-[0.02] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

          <div className="relative z-10 flex flex-col items-center">
            
            <div className="relative w-32 h-32 flex items-center justify-center mb-8">
              <AnimatePresence>
                {stage === 'burst' || stage === 'reveal' ? (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-orange-500/30"
                    initial={{ scale: 0.8, opacity: 1, borderWidth: '2px' }}
                    animate={{ scale: 2.5, opacity: 0, borderWidth: '0px' }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                ) : null}
              </AnimatePresence>

              <motion.div 
                animate={{ y: [0, -10, 0] }} 
                transition={{ duration: 4, ease: "easeInOut" }}
                className="relative z-10 flex items-center justify-center"
              >
                <BrandLogo className="w-32 h-32" animated={true} />
              </motion.div>

            </div>

            <AnimatePresence>
              {stage === 'reveal' && (
                <motion.div
                  initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="text-center"
                >
                  <h1 className="text-2xl md:text-3xl font-light text-slate-900 dark:text-white tracking-[0.2em] mb-2 uppercase transition-colors">
                    Lab <span className="font-semibold text-orange-500 dark:text-orange-400">Provedio</span>
                  </h1>
                  <p className="text-[10px] md:text-xs font-medium text-slate-500 dark:text-slate-400 tracking-widest uppercase transition-colors">
                    Institutional Asset Management
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
