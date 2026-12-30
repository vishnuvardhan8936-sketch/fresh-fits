import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';
import { LOOKBOOK_OUTFITS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/formatters';

export default function LookbookSection() {
  const { products, openProductDrawer } = useStore();

  return (
    <section id="lookbook" className="py-16 sm:py-20 bg-[#F3EFEA] border-y border-[#EAE5DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#4A6B5D] inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              Style Lookbook
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#2C302E]">
              Curated Outfit Combinations
            </h2>
          </div>
          <p className="text-sm text-[#6B726E] max-w-md">
            Thoughtfully paired silhouettes crafted in complementary weaves and earthy tones.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LOOKBOOK_OUTFITS.map((look, idx) => {
            const pairedProducts = look.productIds
              .map((id) => products.find((p) => p.id === id))
              .filter(Boolean);

            return (
              <motion.div
                key={look.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: idx * 0.08, duration: 0.5 }}
                className="bg-white rounded-3xl border border-[#EAE5DF] overflow-hidden flex flex-col shadow-soft"
              >
                <div className="aspect-[4/3] bg-[#FCFAF8] overflow-hidden">
                  <img
                    src={look.image}
                    alt={look.title}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#C07A60] font-medium">
                      {look.occasion}
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-[#2C302E]">
                      {look.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#6B726E] leading-relaxed">
                      {look.description}
                    </p>
                  </div>

                  {pairedProducts.length > 0 && (
                    <div className="pt-3 border-t border-[#EAE5DF] space-y-2">
                      <p className="text-[11px] uppercase tracking-wider text-[#6B726E]">
                        Shop This Pairing
                      </p>
                      {pairedProducts.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openProductDrawer(item)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FCFAF8] hover:bg-[#F3EFEA] border border-[#EAE5DF] text-left transition-colors group"
                        >
                          <span className="text-xs font-medium text-[#2C302E] truncate group-hover:text-[#4A6B5D]">
                            {item.name}
                          </span>
                          <span className="text-xs font-semibold text-[#4A6B5D] inline-flex items-center gap-1 shrink-0">
                            {formatINR(item.price)}
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
