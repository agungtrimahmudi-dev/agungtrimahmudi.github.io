import React, { useRef, useState } from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

/**
 * Clean interactive card with subtle desktop-only amber border sheen.
 * Disabled tilt transform on touch devices to avoid scroll jitter.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  onClick,
}) => {
  const ref = useRef<HTMLElement>(null);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    setGlowPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      opacity: 1,
    });
  };

  const handleLeave = () => {
    setGlowPos((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <article
      ref={ref}
      onClick={onClick}
      onKeyDown={(e) => {
        if (!onClick) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? 'button' : undefined}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative overflow-hidden transition duration-200 hover:-translate-y-1 ${className}`}
    >
      <span
        className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300 hidden md:block"
        style={{
          opacity: glowPos.opacity,
          background: `radial-gradient(260px circle at ${glowPos.x}% ${glowPos.y}%, rgba(245,185,113,0.12), transparent 70%)`,
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col justify-between h-full">
        {children}
      </div>
    </article>
  );
};
