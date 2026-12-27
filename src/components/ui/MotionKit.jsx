import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSpring, animated } from '@react-spring/web';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { animate as animeAnimate } from 'animejs';
import gsap from 'gsap';

/**
 * 1. Magic UI — BorderBeam
 * Animated conic light beam sweeping cleanly around featured containers.
 */
export function BorderBeam({ className = '', duration = 8 }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)] ${className}`}
    >
      <div
        className="absolute aspect-square w-64 -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,#06b6d4_60deg,#6366f1_120deg,transparent_180deg)] opacity-70"
        style={{
          animation: `borderBeamSpin ${duration}s linear infinite`,
          left: '50%',
          top: '50%',
          width: '200%',
          height: '200%',
        }}
      />
    </div>
  );
}

/**
 * 2. Magic UI + Emil Kowalski — ShimmerButton
 * Tactile spring-press CTA with subtle light shimmer sweep.
 */
export function ShimmerButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { y: -1, scale: 1.01 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 450, damping: 28 }}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 px-5 py-2.5 shadow-lg shadow-indigo-500/25 transition-shadow hover:shadow-cyan-500/35 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent animate-[shimmerSlide_2.8s_ease-in-out_infinite]"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}

/**
 * 3. React Bits + React Spring — SpotlightCard
 * Cursor-tracking radial spotlight + subtle spring 3D tilt physics.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(6, 182, 212, 0.14)',
  enableTilt = true,
  onClick,
}) {
  const cardRef = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, visible: false });

  const [springStyle, api] = useSpring(() => ({
    rotateX: 0,
    rotateY: 0,
    scale: 1,
    config: { mass: 1, tension: 280, friction: 24 },
  }));

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCoords({ x, y, visible: true });

    if (enableTilt) {
      const rotateY = ((x / rect.width) - 0.5) * 6;
      const rotateX = ((y / rect.height) - 0.5) * -6;
      api.start({ rotateX, rotateY, scale: 1.01 });
    }
  };

  const handleMouseLeave = () => {
    setCoords((prev) => ({ ...prev, visible: false }));
    api.start({ rotateX: 0, rotateY: 0, scale: 1 });
  };

  return (
    <animated.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: springStyle.rotateX.to(
          (rx) =>
            `perspective(900px) rotateX(${rx}deg) rotateY(${springStyle.rotateY.get()}deg) scale(${springStyle.scale.get()})`
        ),
        willChange: 'transform',
      }}
      className={`relative overflow-hidden glass-panel transition-colors duration-200 hover:border-white/20 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: coords.visible ? 1 : 0,
          background: `radial-gradient(380px circle at ${coords.x}px ${coords.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </animated.div>
  );
}

/**
 * 4. React Bits / Motion Primitives — BlurText
 * Staggered word-by-word blur-to-sharp reveal powered by Framer Motion.
 */
export function BlurText({ text, className = '', delay = 0 }) {
  const words = String(text).split(' ');
  return (
    <span className={`inline-flex flex-wrap gap-x-[0.28em] ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: 'blur(8px)', y: 8 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{
            duration: 0.42,
            delay: delay + idx * 0.045,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * 5. Magic UI + React Spring — NumberTicker
 * Physics-driven numeric counter with tabular-nums alignment.
 */
export function NumberTicker({ value = 0, suffix = '', className = '' }) {
  const { number } = useSpring({
    from: { number: 0 },
    to: { number: Number(value) || 0 },
    delay: 80,
    config: { mass: 1, tension: 140, friction: 20 },
  });

  return (
    <animated.span className={`tabular-nums ${className}`}>
      {number.to((n) => `${Math.round(n)}${suffix}`)}
    </animated.span>
  );
}

/**
 * 6. Motion Primitives — AnimatedTabs
 * Spring-animated active pill indicator using Framer Motion layoutId.
 */
export function AnimatedTabs({ tabs, activeKey, onChange, layoutId = 'activeTabPill', className = '' }) {
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        const Icon = tab.icon;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              isActive ? 'text-white' : 'text-gray-400 hover:text-gray-200 bg-white/5 hover:bg-white/10'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 shadow-lg shadow-indigo-500/25"
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {Icon && <Icon className="w-4 h-4" />}
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className="bg-amber-500 text-slate-950 font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * 7. React Bits — Magnet
 * Subtle magnetic cursor-pull micro-interaction for action buttons.
 */
export function Magnet({ children, strength = 0.2, className = '' }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x, y });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * 8. Emil Kowalski — SpringModal
 * Crisp scale+blur modal dialog with AnimatePresence exit support.
 */
export function SpringModal({ children, onClose, maxWidth = 'max-w-2xl', className = '' }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
      className="modal-overlay"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className={`glass-panel w-full ${maxWidth} p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto shadow-2xl ${className}`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * 9. GSAP Stagger Container
 * Uses GSAP timeline choreography when items mount/change.
 */
export function GsapStaggerGrid({ children, className = '', triggerKey }) {
  const gridRef = useRef(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || !el.children.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.children,
        { opacity: 0, y: 18, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }, gridRef);
    return () => ctx.revert();
  }, [triggerKey]);

  return (
    <div ref={gridRef} className={className}>
      {children}
    </div>
  );
}

/**
 * 10. Anime.js v5 Live Progress Bar
 * Smoothly animates slot occupancy width with Anime.js.
 */
export function AnimeProgressBar({ percentage = 0, colorClass = 'bg-cyan-500' }) {
  const barRef = useRef(null);

  useEffect(() => {
    if (!barRef.current) return;
    const clamped = Math.max(0, Math.min(100, percentage));
    animeAnimate(barRef.current, {
      width: `${clamped}%`,
      duration: 750,
      ease: 'outExpo',
    });
  }, [percentage]);

  return (
    <div className="slot-progress-bg">
      <div ref={barRef} className={`slot-progress-fill ${colorClass}`} style={{ width: '0%' }} />
    </div>
  );
}

/**
 * 11. AutoAnimate wrapper hook re-export
 */
export function useAutoAnimateList() {
  return useAutoAnimate({ duration: 240, easing: 'ease-out' });
}

export { motion, AnimatePresence };
