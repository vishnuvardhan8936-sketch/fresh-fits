import React, { useState } from 'react';
import { MapPin, Clock, Instagram, ShieldCheck, ArrowUpRight, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import { useStore } from '../../context/StoreContext';

export default function Footer() {
  const { settings } = useStore();
  const [policyModal, setPolicyModal] = useState(null);

  return (
    <footer id="visit-us" className="bg-[#F3EFEA] border-t border-[#EAE5DF] text-[#2C302E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Identity */}
          <div className="md:col-span-5 space-y-4">
            <BrandLogo variant="footer" size="md" showTagline />
            <p className="text-sm text-[#6B726E] leading-relaxed max-w-sm pt-2">
              An Indian menswear boutique dedicated to breathable natural fabrics, unhurried
              tailoring, and effortless everyday silhouettes.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#EAE5DF] text-xs font-medium text-[#2C302E] hover:border-[#4A6B5D] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#4A6B5D]" />
                  Follow on Instagram
                </a>
              )}
            </div>
          </div>

          {/* Visit Boutique */}
          <div className="md:col-span-4 space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6B726E]">
              Visit Our Boutique
            </h3>
            <div className="space-y-3 text-sm text-[#2C302E]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#4A6B5D] shrink-0 mt-0.5" />
                <div>
                  <p className="leading-relaxed">{settings.shopAddress}</p>
                  {settings.googleMapsUrl && (
                    <a
                      href={settings.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 mt-1 text-xs font-medium text-[#4A6B5D] hover:underline"
                    >
                      Get Directions <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#4A6B5D] shrink-0 mt-0.5" />
                <p>{settings.openingHours}</p>
              </div>
            </div>
          </div>

          {/* Policies & Store */}
          <div className="md:col-span-3 space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6B726E]">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setPolicyModal({
                      title: 'Return Policy',
                      body: settings.returnPolicy,
                    })
                  }
                  className="text-[#2C302E] hover:text-[#4A6B5D] transition-colors"
                >
                  Return Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setPolicyModal({
                      title: 'Easy Exchange Policy',
                      body: settings.exchangePolicy,
                    })
                  }
                  className="text-[#2C302E] hover:text-[#4A6B5D] transition-colors"
                >
                  Exchange Policy
                </button>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-[#6B726E] hover:text-[#2C302E] transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Store Owner Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#EAE5DF] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B726E]">
          <p>© {new Date().getFullYear()} Fresh Fits. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#4A6B5D]" />
            Curated Menswear • WhatsApp Concierge Ordering
          </p>
        </div>
      </div>

      {/* Policy Modal */}
      {policyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C302E]/30 backdrop-blur-xs"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#EAE5DF] max-w-md w-full p-6 shadow-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="font-serif text-xl font-semibold text-[#2C302E]">
              {policyModal.title}
            </h4>
            <p className="mt-3 text-sm text-[#6B726E] leading-relaxed">{policyModal.body}</p>
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              className="mt-6 w-full py-2.5 rounded-xl bg-[#4A6B5D] text-white text-sm font-medium hover:bg-[#3A554A] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
