import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AnnouncementBar from '../components/layout/AnnouncementBar';
import Header from '../components/layout/Header';
import HeroSection from '../components/layout/HeroSection';
import CatalogSection from '../components/catalog/CatalogSection';
import LookbookSection from '../components/catalog/LookbookSection';
import EditorialHighlights from '../components/catalog/EditorialHighlights';
import TestimonialsSection from '../components/catalog/TestimonialsSection';
import Footer from '../components/layout/Footer';
import ProductDetailDrawer from '../components/product/ProductDetailDrawer';
import InquiryBagDrawer from '../components/inquiry/InquiryBagDrawer';
import SearchModal from '../components/catalog/SearchModal';
import FloatingActions from '../components/common/FloatingActions';
import { useStore } from '../context/StoreContext';

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchParams] = useSearchParams();
  const { products, openProductDrawer, activeProduct } = useStore();

  // Support deep links: /?product=PRODUCT_ID
  useEffect(() => {
    const productId = searchParams.get('product');
    if (productId && products.length > 0 && activeProduct?.id !== productId) {
      const match = products.find((p) => p.id === productId);
      if (match) {
        openProductDrawer(match);
      }
    }
  }, [searchParams, products, activeProduct, openProductDrawer]);

  const scrollToCatalog = (category = 'All') => {
    setActiveCategory(category);
    const el = document.getElementById('collections');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFAF8] text-[#2C302E]">
      <AnnouncementBar />
      <Header onSelectCategory={setActiveCategory} />

      <main className="flex-1">
        <HeroSection
          onExplore={() => scrollToCatalog('All')}
          onNewArrivals={() => scrollToCatalog('New Arrivals')}
        />

        <CatalogSection
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
        />

        <LookbookSection />
        <EditorialHighlights />
        <TestimonialsSection />
      </main>

      <Footer />
      <ProductDetailDrawer />
      <InquiryBagDrawer />
      <SearchModal />
      <FloatingActions />
    </div>
  );
}
