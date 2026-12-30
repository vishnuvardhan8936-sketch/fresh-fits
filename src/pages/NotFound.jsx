import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FCFAF8] flex flex-col items-center justify-center px-6 text-center">
      <BrandLogo variant="primary" size="lg" />
      <p className="mt-8 text-xs font-medium uppercase tracking-[0.2em] text-[#C07A60]">
        404 • Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#2C302E]">
        This rack is currently empty
      </h1>
      <p className="mt-3 text-sm text-[#6B726E] max-w-md">
        The page you are looking for may have been moved or is no longer part of the
        collection.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A6B5D] hover:bg-[#3A554A] text-white text-sm font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Fresh Fits
      </Link>
    </div>
  );
}
