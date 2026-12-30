import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Original geometric F-shaped monogram for Fresh Fits.
 * Features flowing curved top & mid strokes with sharp diagonal terminals.
 */
export default function BrandMonogram({
  size = 40,
  color = '#4A6B5D',
  secondaryColor = '#2C302E',
  animated = false,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animated && !prefersReducedMotion;

  // Primary flowing geometric F stroke
  const primaryPath =
    'M 18 52 L 18 22 C 18 14.5 23.5 11 32 11 L 49 11 L 44.5 17.5 L 31.5 17.5 C 27 17.5 25 19.5 25 23.5 L 25 29.5 L 43 29.5 L 38.5 35.5 L 25 35.5 L 25 47 Z';

  // Secondary tailored architectural notch accent (echoes inner F & lapel cut)
  const accentPath = 'M 32 52 L 32 41 L 44.5 41 L 40.5 46.5 L 37.5 46.5 L 37.5 52 Z';

  if (!shouldAnimate) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Fresh Fits Monogram"
      >
        <path d={primaryPath} fill={color} />
        <path d={accentPath} fill={secondaryColor} />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Fresh Fits Monogram"
    >
      {/* Step 1 & 2: Monogram outline draws smoothly */}
      <motion.path
        d={primaryPath}
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, fillOpacity: 0 }}
        animate={{ pathLength: 1, fillOpacity: 1 }}
        transition={{
          pathLength: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
          fillOpacity: { delay: 0.65, duration: 0.45, ease: 'easeOut' },
        }}
        fill={color}
      />
      {/* Step 3: Secondary geometric notch completes */}
      <motion.path
        d={accentPath}
        stroke={secondaryColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, fillOpacity: 0 }}
        animate={{ pathLength: 1, fillOpacity: 1 }}
        transition={{
          pathLength: { delay: 0.35, duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          fillOpacity: { delay: 0.8, duration: 0.4, ease: 'easeOut' },
        }}
        fill={secondaryColor}
      />
    </svg>
  );
}
