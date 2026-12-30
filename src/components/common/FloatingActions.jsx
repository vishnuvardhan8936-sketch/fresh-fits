import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function FloatingActions() {
  const { settings } = useStore();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const rawNumber = String(settings?.whatsappNumber || '9876543210').replace(/\D/g, '');
  const waTarget =
    rawNumber.startsWith('91') && rawNumber.length === 12
      ? rawNumber
      : `91${rawNumber.slice(-10)}`;

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-3">
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.85, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 8 }}
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll to top"
            className="w-11 h-11 rounded-full bg-white border border-[#EAE5DF] shadow-soft flex items-center justify-center text-[#2C302E] hover:border-[#4A6B5D] hover:text-[#4A6B5D] transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      <a
        href={`https://wa.me/${waTarget}?text=${encodeURIComponent(
          'Hi Fresh Fits! I would like styling assistance with your collection.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="inline-flex items-center gap-2.5 pl-4 pr-5 py-3 rounded-full bg-[#2E8B57] hover:bg-[#267549] text-white shadow-card transition-transform hover:-translate-y-0.5 active:scale-95"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline text-xs font-medium tracking-wide">
          Chat with Stylist
        </span>
      </a>
    </div>
  );
}
