import React, { useMemo, useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/formatters';

export default function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, products, openProductDrawer } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        (p.colour || '').toLowerCase().includes(q)
    );
  }, [query, products]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSearchOpen(false)}
            className="fixed inset-0 z-50 bg-[#2C302E]/30 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-0 z-50 bg-[#FCFAF8] border-b border-[#EAE5DF] shadow-card"
          >
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
              <div className="flex items-center gap-3 bg-white border border-[#EAE5DF] rounded-2xl px-4 py-3 focus-within:border-[#4A6B5D] transition-colors">
                <Search className="w-5 h-5 text-[#6B726E] shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search linen shirts, kurtas, bandhgalas, fabrics..."
                  className="w-full bg-transparent text-sm sm:text-base text-[#2C302E] placeholder:text-[#6B726E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 rounded-lg text-[#6B726E] hover:text-[#2C302E] hover:bg-[#F3EFEA]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6B726E] mb-3">
                  {query.trim() ? `${results.length} matching pieces` : 'Popular in Boutique'}
                </p>

                {results.length === 0 ? (
                  <div className="py-8 text-center text-sm text-[#6B726E]">
                    No garments matched "{query}". Try searching "Linen", "Kurta", or "Sage".
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[55vh] overflow-y-auto pr-1">
                    {results.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          setIsSearchOpen(false);
                          openProductDrawer(product);
                        }}
                        className="flex items-center gap-3.5 p-2.5 rounded-xl bg-white border border-[#EAE5DF] hover:border-[#4A6B5D] text-left transition-colors group"
                      >
                        <img
                          src={product.images?.[0]}
                          alt={product.name}
                          className="w-14 h-16 rounded-lg object-cover bg-[#F3EFEA] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-[#6B726E] truncate">{product.fabric}</p>
                          <p className="font-serif text-sm font-medium text-[#2C302E] truncate group-hover:text-[#4A6B5D]">
                            {product.name}
                          </p>
                          <p className="text-xs font-semibold text-[#2C302E] mt-0.5">
                            {formatINR(product.price)}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#6B726E] group-hover:text-[#4A6B5D] shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
