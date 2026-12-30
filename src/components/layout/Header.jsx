import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ShoppingBag, Menu, X, Heart } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import { useStore } from '../../context/StoreContext';

const NAV_LINKS = [
  { label: 'Home', target: '#top' },
  { label: 'Collections', target: '#collections' },
  { label: 'New Arrivals', target: '#new-arrivals' },
  { label: 'Lookbook', target: '#lookbook' },
  { label: 'Visit Us', target: '#visit-us' },
];

export default function Header({ onSelectCategory }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { bagCount, wishlist, setIsBagOpen, setIsSearchOpen } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (target) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    }

    if (target === '#new-arrivals' && onSelectCategory) {
      onSelectCategory('New Arrivals');
      const el = document.querySelector('#collections');
      el?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (target === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const el = document.querySelector(target);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-white/88 backdrop-blur-md border-[#EAE5DF] shadow-soft'
            : 'bg-white/80 backdrop-blur-md border-[#EAE5DF]/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Mobile menu trigger */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 rounded-lg text-[#2C302E] hover:bg-[#F3EFEA] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Brand Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#top');
            }}
            className="flex items-center shrink-0"
            aria-label="Fresh Fits Home"
          >
            <BrandLogo variant="horizontal" size="sm" className="sm:hidden" />
            <BrandLogo variant="horizontal" size="md" className="hidden sm:inline-flex" />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => handleNavClick(link.target)}
                className="text-sm font-medium text-[#2C302E] hover:text-[#4A6B5D] transition-colors relative py-1 group"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-[#4A6B5D] transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search products"
              className="p-2.5 rounded-full text-[#2C302E] hover:bg-[#F3EFEA] transition-colors"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('#collections')}
              aria-label={`Wishlist (${wishlist.length} saved)`}
              className="hidden sm:inline-flex relative p-2.5 rounded-full text-[#2C302E] hover:bg-[#F3EFEA] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C07A60]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label="Open Inquiry Bag"
              className="relative inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-full bg-[#F3EFEA] hover:bg-[#EAE5DF] text-[#2C302E] transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px] text-[#4A6B5D]" />
              <span className="hidden sm:inline text-xs font-medium tracking-wide">
                Inquiry Bag
              </span>
              {bagCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#4A6B5D] text-white text-[11px] font-medium">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-in Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-[#2C302E]/25 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#FCFAF8] border-r border-[#EAE5DF] flex flex-col justify-between p-6 lg:hidden"
              aria-label="Mobile navigation"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#EAE5DF]">
                  <BrandLogo variant="horizontal" size="sm" />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-2 rounded-lg text-[#6B726E] hover:text-[#2C302E] hover:bg-[#F3EFEA]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-2">
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => handleNavClick(link.target)}
                      className="text-left px-3 py-3 rounded-xl text-base font-medium text-[#2C302E] hover:bg-[#F3EFEA] transition-colors"
                    >
                      {link.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="pt-6 border-t border-[#EAE5DF] space-y-3">
                <p className="text-xs text-[#6B726E] leading-relaxed">
                  Refined Everyday Menswear. Craftsmanship & WhatsApp concierge styling.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsBagOpen(true);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-[#4A6B5D] text-white text-sm font-medium flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  View Inquiry Bag ({bagCount})
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
