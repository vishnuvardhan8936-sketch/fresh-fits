import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Share2,
  ShoppingBag,
  MessageCircle,
  Heart,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Ruler,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../context/StoreContext';
import { DEFAULT_SIZE_CHARTS } from '../../data/seedData';
import { calcDiscount, formatINR } from '../../utils/formatters';

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export default function ProductDetailDrawer() {
  const {
    activeProduct,
    closeProductDrawer,
    addToBag,
    setIsBagOpen,
    wishlist,
    toggleWishlist,
  } = useStore();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [isZoomed, setIsZoomed] = useState(false);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (activeProduct) {
      setSelectedImageIdx(0);
      setIsZoomed(false);
      setShowSizeChart(false);
      const firstAvail = activeProduct.sizes?.[0] || '';
      setSelectedSize(firstAvail);
    }
  }, [activeProduct]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && activeProduct) closeProductDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProduct, closeProductDrawer]);

  if (!activeProduct) return null;

  const images = activeProduct.images?.length
    ? activeProduct.images
    : ['/images/shirt-sage-linen.jpg'];
  const discount = calcDiscount(activeProduct.price, activeProduct.mrp);
  const isWishlisted = wishlist.includes(activeProduct.id);
  const sizeChart =
    DEFAULT_SIZE_CHARTS[activeProduct.category] || DEFAULT_SIZE_CHARTS.Shirts;

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?product=${encodeURIComponent(activeProduct.id)}`;
    const shareData = {
      title: `${activeProduct.name} | Fresh Fits`,
      text: `Check out ${activeProduct.name} (${formatINR(activeProduct.price)}) at Fresh Fits.`,
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      toast.success('Product link copied to clipboard');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error('Could not copy link');
    }
  };

  const handleAddToBag = () => {
    if (!activeProduct.inStock) return;
    if (!selectedSize) {
      toast.error('Please select a size first');
      return;
    }
    addToBag(activeProduct, selectedSize, 1);
  };

  const handleOrderWhatsApp = () => {
    if (!activeProduct.inStock) return;
    if (!selectedSize) {
      toast.error('Please select a size first');
      return;
    }
    addToBag(activeProduct, selectedSize, 1);
    closeProductDrawer();
    setIsBagOpen(true);
  };

  return (
    <AnimatePresence>
      <motion.div
        key="product-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeProductDrawer}
        className="fixed inset-0 z-50 bg-[#2C302E]/35 backdrop-blur-xs"
      />

      <motion.aside
        key="product-drawer"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-[#FCFAF8] border-l border-[#EAE5DF] shadow-card flex flex-col overflow-hidden"
        aria-label={activeProduct.name}
      >
        {/* Top Bar */}
        <div className="px-5 py-4 bg-white border-b border-[#EAE5DF] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#4A6B5D] font-medium">
              {activeProduct.category}
            </p>
            <h2 className="font-serif text-lg font-semibold text-[#2C302E] truncate">
              {activeProduct.name}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share product"
              className="p-2 rounded-full border border-[#EAE5DF] text-[#2C302E] hover:bg-[#F3EFEA] transition-colors"
            >
              {copiedLink ? <Check className="w-4 h-4 text-[#4A6B5D]" /> : <Share2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(activeProduct.id)}
              aria-label="Toggle wishlist"
              className="p-2 rounded-full border border-[#EAE5DF] text-[#2C302E] hover:bg-[#F3EFEA] transition-colors"
            >
              <Heart
                className={`w-4 h-4 ${
                  isWishlisted ? 'fill-[#C07A60] text-[#C07A60]' : ''
                }`}
              />
            </button>
            <button
              type="button"
              onClick={closeProductDrawer}
              aria-label="Close product details"
              className="p-2 rounded-full bg-[#F3EFEA] text-[#2C302E] hover:bg-[#EAE5DF] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[4/5] sm:aspect-[4/4.2] rounded-2xl overflow-hidden bg-[#F3EFEA] border border-[#EAE5DF]">
              <motion.img
                key={images[selectedImageIdx]}
                src={images[selectedImageIdx]}
                alt={`${activeProduct.name} view ${selectedImageIdx + 1}`}
                drag={images.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -50 && selectedImageIdx < images.length - 1) {
                    setSelectedImageIdx((i) => i + 1);
                  } else if (info.offset.x > 50 && selectedImageIdx > 0) {
                    setSelectedImageIdx((i) => i - 1);
                  }
                }}
                onClick={() => setIsZoomed((z) => !z)}
                className={`w-full h-full object-cover transition-transform duration-300 cursor-zoom-in ${
                  isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />

              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                aria-label="Toggle image zoom"
                className="absolute bottom-3 right-3 p-2 rounded-full bg-white/90 border border-[#EAE5DF] text-[#2C302E] shadow-soft"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImageIdx((i) => (i === 0 ? images.length - 1 : i - 1))
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#EAE5DF] text-[#2C302E]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImageIdx((i) => (i === images.length - 1 ? 0 : i + 1))
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#EAE5DF] text-[#2C302E]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`w-16 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      selectedImageIdx === idx
                        ? 'border-[#4A6B5D] opacity-100'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pricing & Status */}
          <div className="bg-white rounded-2xl border border-[#EAE5DF] p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#2C302E]">
                  {formatINR(activeProduct.price)}
                </span>
                {activeProduct.mrp > activeProduct.price && (
                  <span className="text-sm text-[#6B726E] line-through">
                    {formatINR(activeProduct.mrp)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#C07A60]/12 text-[#C07A60] text-xs font-semibold">
                    Save {discount}%
                  </span>
                )}
              </div>

              <span
                className={`text-xs font-medium px-3 py-1 rounded-full ${
                  activeProduct.inStock
                    ? 'bg-[#4A6B5D]/10 text-[#4A6B5D]'
                    : 'bg-[#2C302E]/10 text-[#2C302E]'
                }`}
              >
                {activeProduct.inStock ? 'Available in Store' : 'Currently Out of Stock'}
              </span>
            </div>

            <p className="text-sm text-[#6B726E] leading-relaxed">
              {activeProduct.description}
            </p>

            {/* Attributes Grid */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#EAE5DF] text-xs">
              <div>
                <p className="text-[#6B726E] uppercase tracking-wider text-[10px]">Fabric</p>
                <p className="mt-1 font-medium text-[#2C302E]">{activeProduct.fabric}</p>
              </div>
              <div>
                <p className="text-[#6B726E] uppercase tracking-wider text-[10px]">Fit</p>
                <p className="mt-1 font-medium text-[#2C302E]">{activeProduct.fit || 'Tailored'}</p>
              </div>
              <div>
                <p className="text-[#6B726E] uppercase tracking-wider text-[10px]">Colour</p>
                <p className="mt-1 font-medium text-[#2C302E]">{activeProduct.colour || 'Classic'}</p>
              </div>
            </div>
          </div>

          {/* Size Selector & Size Chart */}
          <div className="bg-white rounded-2xl border border-[#EAE5DF] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#2C302E]">Select Size</p>
              <button
                type="button"
                onClick={() => setShowSizeChart((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A6B5D] hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" />
                {showSizeChart ? 'Hide Size Chart' : 'Size Chart'}
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {ALL_SIZES.map((sz) => {
                const available = activeProduct.sizes?.includes(sz);
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={!available}
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                      !available
                        ? 'bg-[#F3EFEA]/60 text-[#6B726E]/40 border-[#EAE5DF] cursor-not-allowed line-through'
                        : active
                        ? 'bg-[#4A6B5D] text-white border-[#4A6B5D] shadow-soft'
                        : 'bg-white text-[#2C302E] border-[#EAE5DF] hover:border-[#4A6B5D]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>

            {showSizeChart && (
              <div className="mt-3 overflow-x-auto rounded-xl border border-[#EAE5DF]">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F3EFEA] text-[#2C302E]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Size</th>
                      <th className="px-3 py-2 font-semibold">Chest</th>
                      <th className="px-3 py-2 font-semibold">Length</th>
                      <th className="px-3 py-2 font-semibold">Shoulder</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE5DF]">
                    {sizeChart.map((row) => (
                      <tr key={row.size} className="bg-white">
                        <td className="px-3 py-2 font-medium text-[#2C302E]">{row.size}</td>
                        <td className="px-3 py-2 text-[#6B726E]">{row.chest}</td>
                        <td className="px-3 py-2 text-[#6B726E]">{row.length}</td>
                        <td className="px-3 py-2 text-[#6B726E]">{row.shoulder}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeProduct.washCare && (
              <div className="pt-3 border-t border-[#EAE5DF]">
                <p className="text-[11px] uppercase tracking-wider text-[#6B726E] font-medium">
                  Wash Care
                </p>
                <p className="mt-1 text-xs text-[#2C302E] leading-relaxed">
                  {activeProduct.washCare}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#EAE5DF] flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={!activeProduct.inStock}
            onClick={handleAddToBag}
            className="flex-1 py-3.5 px-5 rounded-xl border border-[#4A6B5D] text-[#4A6B5D] hover:bg-[#F3EFEA] disabled:opacity-45 disabled:cursor-not-allowed text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Inquiry Bag
          </button>

          <button
            type="button"
            disabled={!activeProduct.inStock}
            onClick={handleOrderWhatsApp}
            className="flex-1 py-3.5 px-5 rounded-xl bg-[#2E8B57] hover:bg-[#267549] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors shadow-soft"
          >
            <MessageCircle className="w-4 h-4" />
            Order on WhatsApp
          </button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
