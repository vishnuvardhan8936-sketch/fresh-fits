import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { formatINR, calcDiscount } from '../../utils/formatters';
import { useStore } from '../../context/StoreContext';

export default function ProductCard({ product, index = 0 }) {
  const { wishlist, toggleWishlist, openProductDrawer, addToBag, setIsBagOpen } = useStore();
  const prefersReducedMotion = useReducedMotion();

  const isWishlisted = wishlist.includes(product.id);
  const discount = calcDiscount(product.price, product.mrp);
  const defaultSize = product.sizes?.[1] || product.sizes?.[0] || 'M';

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    if (!product.inStock) return;
    addToBag(product, defaultSize, 1);
    setIsBagOpen(true);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <motion.article
      layout
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={() => openProductDrawer(product)}
      className="group cursor-pointer flex flex-col bg-white rounded-2xl border border-[#EAE5DF] overflow-hidden hover:shadow-card transition-shadow duration-300"
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F3EFEA]">
        <img
          src={product.images?.[0] || '/images/shirt-sage-linen.jpg'}
          alt={`${product.name} - ${product.fabric}`}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
            !product.inStock ? 'opacity-75 grayscale-[20%]' : ''
          }`}
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && product.inStock && (
            <span className="px-2.5 py-1 rounded-full bg-[#4A6B5D] text-white text-[10px] font-medium uppercase tracking-[0.12em]">
              New
            </span>
          )}
          {discount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#C07A60] border border-[#EAE5DF] text-[10px] font-semibold uppercase tracking-wider">
              {discount}% Off
            </span>
          )}
          {!product.inStock && (
            <span className="px-2.5 py-1 rounded-full bg-[#2C302E] text-white text-[10px] font-medium uppercase tracking-[0.12em]">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs border border-[#EAE5DF] flex items-center justify-center text-[#2C302E] hover:scale-105 transition-transform"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'fill-[#C07A60] text-[#C07A60]' : 'text-[#2C302E]'
            }`}
          />
        </button>

        {/* Quick Actions Bar on Hover (Desktop) */}
        <div className="hidden sm:flex absolute inset-x-3 bottom-3 gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openProductDrawer(product);
            }}
            className="flex-1 py-2 px-3 rounded-xl bg-white/95 backdrop-blur-sm border border-[#EAE5DF] text-[#2C302E] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F3EFEA] transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Quick View
          </button>
          {product.inStock && (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="flex-1 py-2 px-3 rounded-xl bg-[#4A6B5D] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#3A554A] transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add ({defaultSize})
            </button>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#6B726E] truncate">
            {product.fabric}
          </p>
          <h3 className="mt-1 font-serif text-sm sm:text-base font-medium text-[#2C302E] line-clamp-1 group-hover:text-[#4A6B5D] transition-colors">
            {product.name}
          </h3>
        </div>

        <div className="flex items-baseline justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-base font-semibold text-[#2C302E]">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="text-xs text-[#6B726E] line-through">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>
          {product.inStock && (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Add ${product.name} to Inquiry Bag`}
              className="sm:hidden p-1.5 rounded-lg bg-[#F3EFEA] text-[#4A6B5D] hover:bg-[#EAE5DF]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
