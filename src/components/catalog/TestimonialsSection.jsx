import React from 'react';
import { Star, Quote } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function TestimonialsSection() {
  const { testimonials } = useStore();
  const approved = (testimonials || []).filter((t) => t.approved !== false);

  if (approved.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 bg-[#FCFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#4A6B5D]">
            Clientele Notes
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#2C302E]">
            Worn & Loved Across India
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {approved.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-[#EAE5DF] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-soft"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[#C07A60]">
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#C07A60]" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#EAE5DF]" />
                </div>
                <p className="mt-4 text-sm text-[#2C302E] leading-relaxed">
                  "{item.quote}"
                </p>
              </div>
              <div className="pt-4 border-t border-[#EAE5DF]">
                <p className="font-serif text-sm font-semibold text-[#2C302E]">{item.name}</p>
                <p className="text-xs text-[#6B726E]">{item.city}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
