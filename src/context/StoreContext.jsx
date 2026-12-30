import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchProducts } from '../lib/products';
import { fetchStoreSettings, fetchTestimonials } from '../lib/settings';
import { DEFAULT_STORE_SETTINGS } from '../data/seedData';
import { toast } from 'sonner';

const StoreContext = createContext(null);

const BAG_KEY = 'ff_inquiry_bag_v1';
const WISHLIST_KEY = 'ff_wishlist_v1';
const RECENT_KEY = 'ff_recently_viewed_v1';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_STORE_SETTINGS);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  const [bag, setBag] = useState(() => readStorage(BAG_KEY, []));
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_KEY, []));
  const [recentlyViewed, setRecentlyViewed] = useState(() => readStorage(RECENT_KEY, []));

  const [activeProduct, setActiveProduct] = useState(null);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  const refreshStoreData = useCallback(async () => {
    try {
      const [prodList, storeSettings] = await Promise.all([
        fetchProducts(),
        fetchStoreSettings(),
      ]);
      setProducts(prodList);
      setSettings(storeSettings);
      setTestimonials(fetchTestimonials());
    } catch (err) {
      console.error('Failed to load store data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

  // Persist bag, wishlist, recentlyViewed
  useEffect(() => {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch {
      // ignore
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed));
    } catch {
      // ignore
    }
  }, [recentlyViewed]);

  const addToBag = useCallback((product, size, quantity = 1) => {
    if (!product || !size) return;
    setBag((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.id === product.id && item.size === size
      );
      if (existingIdx > -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: next[existingIdx].quantity + quantity,
        };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.images?.[0] || '/images/shirt-sage-linen.jpg',
          fabric: product.fabric,
          size,
          quantity,
        },
      ];
    });
    toast.success(`Added ${product.name} (${size}) to Inquiry Bag`);
  }, []);

  const updateBagQuantity = useCallback((id, size, delta) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.id === id && item.size === size
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromBag = useCallback((id, size) => {
    setBag((prev) => prev.filter((item) => !(item.id === id && item.size === size)));
  }, []);

  const clearBag = useCallback(() => {
    setBag([]);
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      toast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
      return next;
    });
  }, []);

  const trackViewedProduct = useCallback((productId) => {
    if (!productId) return;
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  }, []);

  const openProductDrawer = useCallback(
    (product) => {
      setActiveProduct(product);
      if (product?.id) {
        trackViewedProduct(product.id);
        const url = new URL(window.location.href);
        url.searchParams.set('product', product.id);
        window.history.replaceState({}, '', url.toString());
      }
    },
    [trackViewedProduct]
  );

  const closeProductDrawer = useCallback(() => {
    setActiveProduct(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has('product')) {
      url.searchParams.delete('product');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const bagTotal = useMemo(
    () => bag.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [bag]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        setProducts,
        settings,
        setSettings,
        testimonials,
        setTestimonials,
        loading,
        refreshStoreData,
        bag,
        bagCount,
        bagTotal,
        addToBag,
        updateBagQuantity,
        removeFromBag,
        clearBag,
        wishlist,
        toggleWishlist,
        recentlyViewed,
        activeProduct,
        openProductDrawer,
        closeProductDrawer,
        isBagOpen,
        setIsBagOpen,
        isSearchOpen,
        setIsSearchOpen,
        announcementDismissed,
        setAnnouncementDismissed,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
