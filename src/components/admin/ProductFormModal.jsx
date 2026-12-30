import React, { useState } from 'react';
import { X, Upload, ArrowLeft, ArrowRight, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { uploadProductImage } from '../../lib/storage';

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export default function ProductFormModal({
  initialProduct,
  categories = ['Shirts', 'Kurtas', 'T-Shirts', 'Trousers', 'Festive'],
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialProduct?.id);

  const [form, setForm] = useState({
    name: initialProduct?.name || '',
    category: initialProduct?.category || categories[0] || 'Shirts',
    price: initialProduct?.price || '',
    mrp: initialProduct?.mrp || '',
    sizes: initialProduct?.sizes || ['S', 'M', 'L', 'XL'],
    fabric: initialProduct?.fabric || '',
    fit: initialProduct?.fit || 'Tailored Fit',
    colour: initialProduct?.colour || '',
    description: initialProduct?.description || '',
    washCare: initialProduct?.washCare || 'Gentle cold wash. Dry in shade.',
    images: initialProduct?.images || [],
    isNew: initialProduct?.isNew ?? true,
    inStock: initialProduct?.inStock ?? true,
    featured: initialProduct?.featured ?? false,
    bestSeller: initialProduct?.bestSeller ?? false,
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const toggleSize = (sz) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz)
        ? prev.sizes.filter((s) => s !== sz)
        : [...prev.sizes, sz],
    }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const res = await uploadProductImage(file, 'products');
        uploadedUrls.push(res.url);
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
      toast.success(`${uploadedUrls.length} image(s) optimized to WebP & attached`);
    } catch (err) {
      toast.error(err?.message || 'Image optimization/upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const moveImage = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= form.images.length) return;
    const next = [...form.images];
    [next[idx], next[target]] = [next[target], next[idx]];
    setForm((prev) => ({ ...prev, images: next }));
  };

  const removeImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) {
      toast.error('Product name and selling price are required.');
      return;
    }
    if (form.sizes.length === 0) {
      toast.error('Select at least one available size.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...form,
        price: Number(form.price),
        mrp: Number(form.mrp) || Number(form.price),
        images:
          form.images.length > 0 ? form.images : ['/images/shirt-sage-linen.jpg'],
      });
      onClose();
    } catch (err) {
      toast.error(err?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C302E]/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FCFAF8] rounded-3xl border border-[#EAE5DF] shadow-card w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 bg-white border-b border-[#EAE5DF] flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#2C302E]">
            {isEditing ? 'Edit Product' : 'Add New Garment'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-[#F3EFEA] text-[#2C302E] hover:bg-[#EAE5DF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Images */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6B726E] mb-2">
              Product Images (Auto-compressed to WebP &lt;250KB)
            </label>
            <div className="flex flex-wrap gap-3">
              {form.images.map((img, idx) => (
                <div
                  key={idx}
                  className="relative w-24 h-28 rounded-xl overflow-hidden border border-[#EAE5DF] bg-white group"
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 p-1 bg-[#2C302E]/75 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => moveImage(idx, -1)}
                      className="text-white p-0.5"
                      title="Move left"
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="text-[#C07A60] p-0.5"
                      title="Remove"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 1)}
                      className="text-white p-0.5"
                      title="Move right"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}

              <label className="w-24 h-28 rounded-xl border-2 border-dashed border-[#EAE5DF] hover:border-[#4A6B5D] bg-white flex flex-col items-center justify-center gap-1.5 cursor-pointer text-[#6B726E] hover:text-[#4A6B5D] transition-colors">
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
                <span className="text-[11px] font-medium">
                  {uploading ? 'Optimizing' : 'Upload'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#2C302E] mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Udaipur Sage Linen Shirt"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C302E] mb-1">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C302E] mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                required
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C302E] mb-1">
                Original MRP (₹)
              </label>
              <input
                type="number"
                min="1"
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C302E] mb-1">Fabric</label>
              <input
                type="text"
                value={form.fabric}
                onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                placeholder="e.g. 100% European Linen"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C302E] mb-1">Fit</label>
              <input
                type="text"
                value={form.fit}
                onChange={(e) => setForm({ ...form, fit: e.target.value })}
                placeholder="e.g. Tailored Relaxed Fit"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C302E] mb-1">Colour</label>
              <input
                type="text"
                value={form.colour}
                onChange={(e) => setForm({ ...form, colour: e.target.value })}
                placeholder="e.g. Sage Olive"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2C302E] mb-1">
                Available Sizes
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSize(sz)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      form.sizes.includes(sz)
                        ? 'bg-[#4A6B5D] text-white border-[#4A6B5D]'
                        : 'bg-white text-[#6B726E] border-[#EAE5DF]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Wash Care
            </label>
            <input
              type="text"
              value={form.washCare}
              onChange={(e) => setForm({ ...form, washCare: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { key: 'inStock', label: 'In Stock' },
              { key: 'isNew', label: 'New Arrival' },
              { key: 'featured', label: 'Featured' },
              { key: 'bestSeller', label: 'Best Seller' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-xs font-medium text-[#2C302E] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(form[item.key])}
                  onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                  className="rounded text-[#4A6B5D] focus:ring-[#4A6B5D]"
                />
                {item.label}
              </label>
            ))}
          </div>

          <div className="pt-4 border-t border-[#EAE5DF] flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-[#EAE5DF] text-sm font-medium text-[#2C302E] hover:bg-[#F3EFEA]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2.5 rounded-xl bg-[#4A6B5D] hover:bg-[#3A554A] disabled:opacity-60 text-white text-sm font-medium"
            >
              {saving ? 'Saving...' : isEditing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
