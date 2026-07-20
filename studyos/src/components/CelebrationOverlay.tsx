import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Sparkles } from 'lucide-react';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
}

interface CelebrationOverlayProps {
  message: string;
  onComplete: () => void;
}

const COLORS = [
  '#818cf8', // primary-400
  '#34d399', // emerald-400
  '#fbbf24', // amber-400
  '#60a5fa', // blue-400
  '#f472b6', // pink-400
  '#a78bfa', // violet-400
];

export function CelebrationOverlay({ message, onComplete }: CelebrationOverlayProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    // Generate 45 random particles shooting outward
    const newParticles: Particle[] = Array.from({ length: 45 }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 80 + Math.random() * 150;
      return {
        id: i,
        x: Math.cos(angle) * velocity,
        y: Math.sin(angle) * velocity - 100, // adjust origin upward slightly
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: 6 + Math.random() * 10,
        rotation: Math.random() * 360,
      };
    });
    setParticles(newParticles);

    // Auto dismiss after 3 seconds
    const timer = setTimeout(() => {
      onComplete();
    }, 2800);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center overflow-hidden">
      {/* Background Dimming Glow (subtle, transient) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      {/* Confetti Explosion Source (Centered) */}
      <div className="relative w-0 h-0 flex items-center justify-center">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
            animate={{
              x: p.x,
              y: [0, p.y * 0.5, p.y, p.y + 150], // parabolic path arc
              scale: [0, 1.2, 1, 0.8],
              rotate: [0, p.rotation, p.rotation * 2, p.rotation * 3],
              opacity: [1, 1, 0.9, 0],
            }}
            transition={{
              duration: 1.8 + Math.random() * 0.8,
              ease: 'easeOut',
            }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              borderRadius: Math.random() > 0.5 ? '50%' : '20%',
            }}
          />
        ))}
      </div>

      {/* Celebration Card / Dialog Dropdown */}
      <div className="absolute top-16 left-4 right-4 pointer-events-auto flex justify-center">
        <motion.div
          initial={{ y: -100, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -80, opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', damping: 20, stiffness: 200 }}
          className="bg-neutral-900 border border-primary-500/30 text-white rounded-3xl p-5 shadow-2xl max-w-sm w-full flex items-center gap-4 relative overflow-hidden"
        >
          {/* Subtle gradient background shine */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-emerald-500/10 pointer-events-none" />

          {/* Decorative left border accent */}
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-primary-500 to-emerald-500" />

          {/* Left badge/icon */}
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-500/20 to-emerald-500/20 border border-primary-500/30 flex items-center justify-center flex-shrink-0">
            <Award className="w-6 h-6 text-primary-400 animate-pulse" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Sparkles className="w-3.5 h-3.5 text-primary-400" />
              <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest">Goal Completed!</span>
            </div>
            <p className="text-sm font-semibold text-neutral-100 leading-snug">{message}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
