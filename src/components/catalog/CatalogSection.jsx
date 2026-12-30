import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Heart, RotateCcw } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ProductCard from './ProductCard';
import ProductSkeleton from './ProductSkeleton';

const SIZES = ['All', 'S', 'M', 'L', 'XL', 'XXL'];
const PRICE_RANGES = [
  { label: 'All Prices', value: 'all' },
  { label: 'Under ₹2,000', value: 'under-2000' },
  { label: '₹2,000 – ₹3,500', value: '2000-3500' },
  { label: 'Above ₹3,500', value: 'above-3500' },
];

export default function CatalogSection({ activeCategory, setActiveCategory }) {
  const { products, settings, loading, wishlist } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSize, setSelectedSize] = useState('All');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const categories = useMemo(() => {
    const dynamic = settings?.categories?.length
      ? settings.categories
      : ['Shirts', 'Kurtas', 'T-Shirts', 'Trousers', 'Festive'];
    return ['All', ...dynamic, 'New Arrivals'];
  }, [settings?.categories]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (activeCategory === 'New Arrivals') {
      list = list.filter((p) => p.isNew);
    } else if (activeCategory && activeCategory !== 'All') {
      list = list.filter((p) => p.category === activeCategory);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.colour || '').toLowerCase().includes(q)
      );
    }

    if (selectedSize !== 'All') {
      list = list.filter((p) => Array.isArray(p.sizes) && p.sizes.includes(selectedSize));
    }

    if (priceRange === 'under-2000') {
      list = list.filter((p) => Number(p.price) < 2000);
    } else if (priceRange === '2000-3500') {
      list = list.filter((p) => Number(p.price) >= 2000 && Number(p.price) <= 3500);
    } else if (priceRange === 'above-3500') {
      list = list.filter((p) => Number(p.price) > 3500);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    if (wishlistOnly) {
      list = list.filter((p) => wishlist.includes(p.id));
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'newest') {
      list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    } else {
      list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return list;
  }, [
    products,
    activeCategory,
    searchTerm,
    selectedSize,
    priceRange,
    inStockOnly,
    wishlistOnly,
    wishlist,
    sortBy,
  ]);

  const resetFilters = () => {
    setActiveCategory('All');
    setSearchTerm('');
    setSelectedSize('All');
    setPriceRange('all');
    setSortBy('featured');
    setInStockOnly(false);
    setWishlistOnly(false);
  };

  return (
    <section id="collections" className="py-14 sm:py-20 bg-[#FCFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#EAE5DF]">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#4A6B5D]">
              Curated Wardrobe
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#2C302E]">
              The Fresh Fits Collection
            </h2>
          </div>

          {/* Search & Filter Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#6B726E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter by name, fabric..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#EAE5DF] text-sm text-[#2C302E] placeholder:text-[#6B726E] focus:outline-none focus:border-[#4A6B5D]"
              />
            </div>

            <button
              type="button"
              onClick={() => setWishlistOnly((v) => !v)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium transition-colors ${
                wishlistOnly
                  ? 'bg-[#C07A60] text-white border-[#C07A60]'
                  : 'bg-white text-[#2C302E] border-[#EAE5DF] hover:border-[#4A6B5D]'
              }`}
            >
              <Heart className={`w-4 h-4 ${wishlistOnly ? 'fill-white' : ''}`} />
              <span className="hidden sm:inline">Saved</span>
              {wishlist.length > 0 && <span>({wishlist.length})</span>}
            </button>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium transition-colors ${
                filtersOpen
                  ? 'bg-[#2C302E] text-white border-[#2C302E]'
                  : 'bg-white text-[#2C302E] border-[#EAE5DF] hover:border-[#4A6B5D]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>

        {/* Category Pills with Animated Indicator */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive ? 'text-white' : 'text-[#6B726E] hover:text-[#2C302E] bg-[#F3EFEA]/70'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeCategoryPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#4A6B5D]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Expandable Filters Bar */}
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-5 rounded-2xl bg-[#F3EFEA] border border-[#EAE5DF] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
          >
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#6B726E] mb-2">
                Size
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedSize === sz
                        ? 'bg-[#4A6B5D] text-white border-[#4A6B5D]'
                        : 'bg-white text-[#2C302E] border-[#EAE5DF]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#6B726E] mb-2">
                Price Range
              </label>
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EAE5DF] text-sm text-[#2C302E] focus:outline-none focus:border-[#4A6B5D]"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#6B726E] mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EAE5DF] text-sm text-[#2C302E] focus:outline-none focus:border-[#4A6B5D]"
              >
                <option value="featured">Featured</option>
                <option value="newest">New Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-[#2C302E]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded border-[#EAE5DF] text-[#4A6B5D] focus:ring-[#4A6B5D]"
                />
                In stock only
              </label>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A6B5D] hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </motion.div>
        )}

        {/* Product Grid */}
        <div className="mt-8">
          {loading ? (
            <ProductSkeleton count={8} />
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 px-6 text-center bg-white rounded-3xl border border-[#EAE5DF]">
              <p className="font-serif text-2xl text-[#2C302E]">No pieces match your selection</p>
              <p className="mt-2 text-sm text-[#6B726E]">
                Try clearing a filter or exploring another category.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#4A6B5D] text-white text-sm font-medium hover:bg-[#3A554A] transition-colors"
              >
                View All Menswear
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
