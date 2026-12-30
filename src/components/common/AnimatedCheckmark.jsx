import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function AnimatedCheckmark({ size = 64, className = '' }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <motion.circle
        cx="32"
        cy="32"
        r="28"
        stroke="#4A6B5D"
        strokeWidth="2.5"
        fill="#4A6B5D"
        fillOpacity="0.08"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M20 33 L28 41 L45 24"
        stroke="#4A6B5D"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.3, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}
