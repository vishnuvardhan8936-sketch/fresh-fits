import React from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useStore } from '../../context/StoreContext';

export default function HeroSection({ onExplore, onNewArrivals }) {
  const { settings } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const imageY = useTransform(scrollY, [0, 500], [0, prefersReducedMotion ? 0 : 40]);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#FCFAF8] border-b border-[#EAE5DF]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Copy */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-3 px-3.5 py-2 rounded-full bg-[#F3EFEA] border border-[#EAE5DF]"
            >
              <BrandLogo variant="monogram" size="xs" animated />
              <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#4A6B5D]">
                Refined Everyday Menswear
              </span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#2C302E] leading-[1.1]"
            >
              {settings.heroTitle || 'Dress Better. Feel Different.'}
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="text-base sm:text-lg text-[#6B726E] leading-relaxed max-w-lg"
            >
              {settings.heroSubtitle ||
                'Discover timeless menswear designed for your everyday style.'}
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2"
            >
              <motion.button
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                type="button"
                onClick={onExplore}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#4A6B5D] hover:bg-[#3A554A] text-white text-sm font-medium tracking-wide transition-colors shadow-soft"
              >
                Explore Collection
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                type="button"
                onClick={onNewArrivals}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white border border-[#EAE5DF] hover:border-[#4A6B5D] text-[#2C302E] text-sm font-medium tracking-wide transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#C07A60]" />
                Discover New Arrivals
              </motion.button>
            </motion.div>

            {/* Boutique Trust Strip */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="pt-4 grid grid-cols-3 gap-4 border-t border-[#EAE5DF] max-w-md"
            >
              <div>
                <p className="font-serif text-lg sm:text-xl font-semibold text-[#2C302E]">100%</p>
                <p className="text-xs text-[#6B726E]">Natural Fabrics</p>
              </div>
              <div>
                <p className="font-serif text-lg sm:text-xl font-semibold text-[#2C302E]">14-Day</p>
                <p className="text-xs text-[#6B726E]">Easy Exchange</p>
              </div>
              <div>
                <p className="font-serif text-lg sm:text-xl font-semibold text-[#2C302E]">Direct</p>
                <p className="text-xs text-[#6B726E]">WhatsApp Styling</p>
              </div>
            </motion.div>
          </div>

          {/* Editorial Photography with subtle parallax */}
          <div className="lg:col-span-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[4/5] sm:aspect-[16/13] lg:aspect-[4/4.6] rounded-3xl overflow-hidden bg-[#F3EFEA] border border-[#EAE5DF] shadow-card"
            >
              <motion.img
                style={{ y: imageY }}
                src={settings.heroImage || '/images/hero-editorial.jpg'}
                alt="Fresh Fits editorial menswear lookbook"
                className="w-full h-[108%] -top-[4%] relative object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2C302E]/25 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 bg-white/90 backdrop-blur-md rounded-2xl px-4 py-3 border border-[#EAE5DF]">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.15em] text-[#4A6B5D] font-medium">
                    Season Edit
                  </p>
                  <p className="font-serif text-sm sm:text-base font-medium text-[#2C302E]">
                    European Linen & Handloom Cotton
                  </p>
                </div>
                <span className="text-xs font-medium text-[#2C302E] px-3 py-1.5 rounded-full bg-[#F3EFEA]">
                  Explore
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
