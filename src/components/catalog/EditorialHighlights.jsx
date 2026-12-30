import React, { useMemo } from 'react';
import { Award, Clock } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ProductCard from './ProductCard';

export default function EditorialHighlights() {
  const { products, recentlyViewed } = useStore();

  const bestSellers = useMemo(
    () => products.filter((p) => p.bestSeller).slice(0, 4),
    [products]
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4),
    [recentlyViewed, products]
  );

  return (
    <div className="bg-[#FCFAF8]">
      {bestSellers.length > 0 && (
        <section className="py-14 sm:py-16 border-b border-[#EAE5DF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C07A60] inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                Client Favourites
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#2C302E]">
                Best Sellers
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {bestSellers.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {recentProducts.length > 0 && (
        <section className="py-14 sm:py-16 border-b border-[#EAE5DF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#4A6B5D] inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Continue Browsing
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#2C302E]">
                Recently Viewed
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {recentProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
