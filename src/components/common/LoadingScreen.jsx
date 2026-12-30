import React from 'react';
import { motion } from 'framer-motion';
import BrandLogo from './BrandLogo';

export default function LoadingScreen({ message = 'Curating your wardrobe...' }) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FCFAF8] px-6"
    >
      <BrandLogo variant="primary" size="xl" animated showTagline />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.5 }}
        className="mt-8 flex flex-col items-center gap-3"
      >
        <div className="h-[2px] w-32 overflow-hidden rounded-full bg-[#EAE5DF]">
          <motion.div
            className="h-full bg-[#4A6B5D]"
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
          />
        </div>
        <p className="text-xs tracking-[0.16em] uppercase text-[#6B726E]">{message}</p>
      </motion.div>
    </motion.div>
  );
}
