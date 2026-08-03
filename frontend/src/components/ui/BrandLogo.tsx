import { motion } from 'framer-motion';

interface BrandLogoProps {
  className?: string;
  animated?: boolean;
}

export function BrandLogo({ className = "w-10 h-10", animated = false }: BrandLogoProps) {
  const pathVariants = animated 
    ? {
        initial: { pathLength: 0, opacity: 0 },
        animate: { pathLength: 1, opacity: 1 }
      }
    : {
        initial: { pathLength: 1, opacity: 1 },
        animate: { pathLength: 1, opacity: 1 }
      };

  return (
    <svg 
      viewBox="0 0 100 100" 
      className={`${className} overflow-visible drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]`}
      fill="none"
    >
      <defs>
        <linearGradient id="gradL" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
        
        <linearGradient id="gradBTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
        
        <linearGradient id="gradBBot" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#db2777" />
        </linearGradient>

        <linearGradient id="gradOrbit" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
          <stop offset="50%" stopColor="#6366f1" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
        </linearGradient>
      </defs>

      <motion.path
        d="M 15 75 A 45 20 -30 1 1 85 25 A 45 20 -30 1 1 15 75"
        stroke="url(#gradOrbit)"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={animated ? { pathLength: 0, opacity: 0, rotate: -15, originX: '50%', originY: '50%' } : { pathLength: 1, opacity: 1, rotate: 0, originX: '50%', originY: '50%' }}
        animate={animated ? { pathLength: 1, opacity: 1, rotate: 0 } : { pathLength: 1, opacity: 1, rotate: 0 }}
        transition={animated ? { duration: 2.5, ease: "easeOut" } : { duration: 0 }}
      />

      <motion.path
        d="M 22 20 L 22 75 A 10 10 0 0 0 32 85 L 75 85"
        stroke="url(#gradL)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={pathVariants.initial}
        animate={pathVariants.animate}
        transition={animated ? { duration: 1.4, ease: "easeInOut" } : { duration: 0 }}
      />

      <motion.path
        d="M 38 48 L 52 48 A 15 15 0 0 0 52 18 L 38 18"
        stroke="url(#gradBTop)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={pathVariants.initial}
        animate={pathVariants.animate}
        transition={animated ? { duration: 1.1, ease: "easeOut", delay: 0.3 } : { duration: 0 }}
      />

      <motion.path
        d="M 38 52 L 58 52 A 12 12 0 0 1 58 76 L 38 76"
        stroke="url(#gradBBot)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={pathVariants.initial}
        animate={pathVariants.animate}
        transition={animated ? { duration: 1.1, ease: "easeOut", delay: 0.5 } : { duration: 0 }}
      />

      <motion.circle
        cx="75"
        cy="20"
        r="3.5"
        fill="#facc15"
        initial={animated ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
        animate={animated ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1 }}
        transition={animated ? { duration: 0.6, delay: 1.4, type: "spring", bounce: 0.6 } : { duration: 0 }}
      />
    </svg>
  );
}
