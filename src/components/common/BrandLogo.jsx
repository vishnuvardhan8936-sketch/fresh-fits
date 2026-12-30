import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import BrandMonogram from './BrandMonogram';

const SIZE_MAP = {
  xs: { icon: 24, title: 'text-sm', tracking: 'tracking-[0.18em]', sub: 'text-[9px]' },
  sm: { icon: 30, title: 'text-base', tracking: 'tracking-[0.2em]', sub: 'text-[10px]' },
  md: { icon: 36, title: 'text-lg', tracking: 'tracking-[0.22em]', sub: 'text-[10px]' },
  lg: { icon: 48, title: 'text-2xl', tracking: 'tracking-[0.24em]', sub: 'text-xs' },
  xl: { icon: 64, title: 'text-3xl sm:text-4xl', tracking: 'tracking-[0.26em]', sub: 'text-xs' },
};

/**
 * Reusable Fresh Fits Brand Logo supporting 5 variants:
 * - primary: Stacked/signature monogram + FRESH FITS
 * - monogram: Standalone monogram
 * - horizontal: Monogram left + wordmark right
 * - favicon: Compact simplified monogram
 * - footer: Elegant horizontal brand identity with tagline
 */
export default function BrandLogo({
  variant = 'horizontal',
  size = 'md',
  color = '#4A6B5D',
  secondaryColor = '#2C302E',
  animated = false,
  showWordmark = true,
  showTagline = false,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animated && !prefersReducedMotion;
  const dims = SIZE_MAP[size] || SIZE_MAP.md;

  if (variant === 'monogram' || variant === 'favicon' || !showWordmark) {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <BrandMonogram
          size={dims.icon}
          color={color}
          secondaryColor={secondaryColor}
          animated={shouldAnimate}
        />
      </div>
    );
  }

  const wordmarkMotionProps = shouldAnimate
    ? {
        initial: { opacity: 0, y: 4 },
        animate: { opacity: 1, y: 0 },
        transition: { delay: 0.75, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
      }
    : {};

  if (variant === 'primary') {
    return (
      <div className={`inline-flex flex-col items-center text-center select-none ${className}`}>
        <BrandMonogram
          size={dims.icon}
          color={color}
          secondaryColor={secondaryColor}
          animated={shouldAnimate}
        />
        <motion.div {...wordmarkMotionProps} className="mt-2">
          <span
            className={`block font-serif font-semibold uppercase text-[#2C302E] ${dims.title} ${dims.tracking}`}
          >
            FRESH FITS
          </span>
          {showTagline && (
            <span className={`block mt-1 font-sans text-[#6B726E] tracking-[0.14em] uppercase ${dims.sub}`}>
              Refined Everyday Menswear
            </span>
          )}
        </motion.div>
      </div>
    );
  }

  // horizontal & footer variants
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <BrandMonogram
        size={dims.icon}
        color={color}
        secondaryColor={secondaryColor}
        animated={shouldAnimate}
      />
      <motion.div {...wordmarkMotionProps} className="flex flex-col leading-none">
        <span
          className={`font-serif font-semibold uppercase text-[#2C302E] ${dims.title} ${dims.tracking}`}
        >
          FRESH FITS
        </span>
        {(variant === 'footer' || showTagline) && (
          <span className={`mt-1.5 font-sans text-[#6B726E] tracking-[0.14em] uppercase ${dims.sub}`}>
            Refined Everyday Menswear
          </span>
        )}
      </motion.div>
    </div>
  );
}
