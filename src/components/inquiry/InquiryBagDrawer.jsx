import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  MessageCircle,
  ArrowRight,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../context/StoreContext';
import { createInquiry } from '../../lib/inquiries';
import { buildWhatsAppInquiryUrl, formatINR } from '../../utils/formatters';
import AnimatedCheckmark from '../common/AnimatedCheckmark';

const customerSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(80, 'Name is too long.'),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Please enter a valid 10-digit Indian mobile number.'),
  city: z.string().trim().max(80, 'Location is too long.').optional(),
});

export default function InquiryBagDrawer() {
  const {
    bag,
    bagTotal,
    isBagOpen,
    setIsBagOpen,
    updateBagQuantity,
    removeFromBag,
    clearBag,
    settings,
  } = useStore();

  const [step, setStep] = useState('bag'); // 'bag' | 'form' | 'success'
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      customerName: '',
      phone: '',
      city: '',
    },
  });

  const handleClose = () => {
    setIsBagOpen(false);
    setTimeout(() => {
      if (step === 'success') {
        setStep('bag');
        setWhatsappUrl('');
        reset();
      } else {
        setStep('bag');
      }
      setSubmitError('');
    }, 250);
  };

  const onSubmitInquiry = async (values) => {
    if (bag.length === 0) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      await createInquiry({
        customerName: values.customerName,
        phone: values.phone,
        city: values.city || '',
        items: bag,
        totalPrice: bagTotal,
      });

      const url = buildWhatsAppInquiryUrl({
        whatsappNumber: settings?.whatsappNumber,
        customerName: values.customerName,
        phone: values.phone,
        city: values.city || '',
        items: bag,
        totalPrice: bagTotal,
      });

      setWhatsappUrl(url);
      setStep('success');
      clearBag();
      toast.success('Inquiry saved! Opening WhatsApp...');

      // Attempt to open WhatsApp; user also has fallback button if popup blocked
      const win = window.open(url, '_blank', 'noopener,noreferrer');
      if (!win) {
        toast.info('Popup blocked by browser — tap "Open WhatsApp" below.');
      }
    } catch (err) {
      console.error('Failed to save inquiry:', err);
      const msg =
        err?.message ||
        'Could not save your inquiry right now. Please check your connection and try again.';
      setSubmitError(msg);
      toast.error('Failed to save inquiry. Nothing was sent to WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isBagOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-[#2C302E]/35 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#FCFAF8] border-l border-[#EAE5DF] shadow-card flex flex-col"
            aria-label="Inquiry Bag"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-white border-b border-[#EAE5DF] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#4A6B5D]" />
                <h2 className="font-serif text-lg font-semibold text-[#2C302E]">
                  {step === 'bag'
                    ? 'Your Inquiry Bag'
                    : step === 'form'
                    ? 'Your Details'
                    : 'Inquiry Confirmed'}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close Inquiry Bag"
                className="p-2 rounded-full bg-[#F3EFEA] text-[#2C302E] hover:bg-[#EAE5DF] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {step === 'success' ? (
                <div className="py-10 text-center space-y-5">
                  <div className="flex justify-center">
                    <AnimatedCheckmark size={72} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-serif text-2xl font-semibold text-[#2C302E]">
                      Thank you for your inquiry
                    </h3>
                    <p className="text-sm text-[#6B726E] leading-relaxed max-w-xs mx-auto">
                      Your selection has been recorded. Complete your styling & order chat with
                      us on WhatsApp.
                    </p>
                  </div>

                  <div className="pt-2 space-y-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-5 rounded-xl bg-[#2E8B57] hover:bg-[#267549] text-white text-sm font-medium inline-flex items-center justify-center gap-2 shadow-soft transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Open WhatsApp
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-full py-3 rounded-xl bg-white border border-[#EAE5DF] text-sm font-medium text-[#2C302E] hover:bg-[#F3EFEA] transition-colors"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </div>
              ) : bag.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-[#F3EFEA] flex items-center justify-center text-[#4A6B5D]">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="font-serif text-xl text-[#2C302E]">Your Inquiry Bag is empty</p>
                    <p className="mt-1.5 text-sm text-[#6B726E] max-w-xs mx-auto">
                      Select shirts, kurtas, or festive pieces to inquire directly on WhatsApp.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-6 py-2.5 rounded-full bg-[#4A6B5D] text-white text-sm font-medium hover:bg-[#3A554A] transition-colors"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : step === 'bag' ? (
                <div className="space-y-3.5">
                  {bag.map((item) => (
                    <div
                      key={`${item.id}-${item.size}`}
                      className="flex gap-3.5 p-3.5 rounded-2xl bg-white border border-[#EAE5DF]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-24 rounded-xl object-cover bg-[#F3EFEA] shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-sm font-semibold text-[#2C302E] truncate">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeFromBag(item.id, item.size)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#6B726E] hover:text-[#C07A60] p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs text-[#6B726E] mt-0.5">
                            Size: <span className="font-medium text-[#2C302E]">{item.size}</span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="inline-flex items-center rounded-lg border border-[#EAE5DF] bg-[#FCFAF8]">
                            <button
                              type="button"
                              onClick={() => updateBagQuantity(item.id, item.size, -1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 text-[#2C302E] hover:bg-[#F3EFEA] rounded-l-lg"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium text-[#2C302E]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBagQuantity(item.id, item.size, 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 text-[#2C302E] hover:bg-[#F3EFEA] rounded-r-lg"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <p className="text-sm font-semibold text-[#2C302E]">
                            {formatINR(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <form
                  id="customer-inquiry-form"
                  onSubmit={handleSubmit(onSubmitInquiry)}
                  className="space-y-4"
                >
                  <div className="p-4 rounded-2xl bg-[#F3EFEA] border border-[#EAE5DF] text-xs text-[#2C302E] space-y-1">
                    <p className="font-medium">
                      {bag.reduce((s, i) => s + i.quantity, 0)} piece(s) selected • Estimated Total:{' '}
                      <span className="font-semibold">{formatINR(bagTotal)}</span>
                    </p>
                    <p className="text-[#6B726E]">
                      Share your details so our stylist can confirm availability and sizing on
                      WhatsApp.
                    </p>
                  </div>

                  {submitError && (
                    <div className="p-3.5 rounded-xl bg-[#C07A60]/10 border border-[#C07A60]/30 flex items-start gap-2.5 text-xs text-[#2C302E]">
                      <AlertCircle className="w-4 h-4 text-[#C07A60] shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#2C302E] mb-1.5">
                      Full Name <span className="text-[#C07A60]">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Arjun Sharma"
                      {...register('customerName')}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#EAE5DF] text-sm text-[#2C302E] focus:outline-none focus:border-[#4A6B5D]"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-[#C07A60]">
                        {errors.customerName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#2C302E] mb-1.5">
                      Indian Mobile Number <span className="text-[#C07A60]">*</span>
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3.5 rounded-l-xl bg-[#F3EFEA] border border-r-0 border-[#EAE5DF] text-sm text-[#6B726E]">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        {...register('phone')}
                        className="w-full px-4 py-3 rounded-r-xl bg-white border border-[#EAE5DF] text-sm text-[#2C302E] focus:outline-none focus:border-[#4A6B5D]"
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1 text-xs text-[#C07A60]">{errors.phone.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#2C302E] mb-1.5">
                      Area / City <span className="text-[#6B726E] font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Indiranagar, Bengaluru"
                      {...register('city')}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#EAE5DF] text-sm text-[#2C302E] focus:outline-none focus:border-[#4A6B5D]"
                    />
                    {errors.city && (
                      <p className="mt-1 text-xs text-[#C07A60]">{errors.city.message}</p>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* Footer */}
            {bag.length > 0 && step !== 'success' && (
              <div className="p-5 bg-white border-t border-[#EAE5DF] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6B726E]">Estimated Total</span>
                  <span className="font-serif text-xl font-semibold text-[#2C302E]">
                    {formatINR(bagTotal)}
                  </span>
                </div>

                {step === 'bag' ? (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setStep('form')}
                      className="w-full py-3.5 px-5 rounded-xl bg-[#4A6B5D] hover:bg-[#3A554A] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors shadow-soft"
                    >
                      Proceed to WhatsApp Inquiry
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-full py-2.5 text-xs font-medium text-[#6B726E] hover:text-[#2C302E]"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      disabled={submitting}
                      className="px-4 py-3.5 rounded-xl border border-[#EAE5DF] text-sm font-medium text-[#2C302E] hover:bg-[#F3EFEA]"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      form="customer-inquiry-form"
                      disabled={submitting}
                      className="flex-1 py-3.5 px-5 rounded-xl bg-[#2E8B57] hover:bg-[#267549] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors shadow-soft"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {submitting ? 'Saving Inquiry...' : 'Confirm & Open WhatsApp'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
