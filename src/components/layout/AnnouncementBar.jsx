import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function AnnouncementBar() {
  const { settings, announcementDismissed, setAnnouncementDismissed } = useStore();

  const isVisible =
    settings?.announcementVisible && !announcementDismissed && Boolean(settings?.announcementText);

  return (
    <AnimatePresence initial={false}>
      {isVisible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden bg-[#F3EFEA] border-b border-[#EAE5DF]"
        >
          <div className="max-w-7xl mx-auto px-10 py-2.5 text-center">
            <p className="text-xs sm:text-[13px] font-medium tracking-[0.04em] text-[#2C302E]">
              {settings.announcementText}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAnnouncementDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#6B726E] hover:text-[#2C302E] hover:bg-[#EAE5DF]/60 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
