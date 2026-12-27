import React, { useEffect, useRef } from 'react';
import { useRive } from '@rive-app/react-canvas';
import { animate } from 'animejs';

/**
 * RiveCampusBadge
 * Integrates @rive-app/react-canvas for state-machine ready vector animations,
 * paired with an Anime.js v5 orbital pulse ring so the campus live indicator
 * remains crisp even offline or when no external .riv asset is provided.
 */
export default function RiveCampusBadge({ src = null, label = 'NMIET Live', className = '' }) {
  const ringRef = useRef(null);
  const { RiveComponent } = useRive(
    src
      ? {
          src,
          autoplay: true,
        }
      : null
  );

  useEffect(() => {
    if (!ringRef.current) return;
    const anim = animate(ringRef.current, {
      scale: [1, 1.45, 1],
      opacity: [0.85, 0.15, 0.85],
      duration: 2200,
      loop: true,
      ease: 'inOutSine',
    });
    return () => {
      if (anim && typeof anim.pause === 'function') anim.pause();
    };
  }, []);

  return (
    <div
      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-[11px] font-semibold text-cyan-300 ${className}`}
    >
      <span className="relative flex h-3 w-3 items-center justify-center">
        {src && RiveComponent ? (
          <RiveComponent className="w-3.5 h-3.5" />
        ) : (
          <>
            <span
              ref={ringRef}
              className="absolute inset-0 rounded-full bg-cyan-400/50"
            />
            <span className="relative h-1.5 w-1.5 rounded-full bg-cyan-400" />
          </>
        )}
      </span>
      <span>{label}</span>
    </div>
  );
}
