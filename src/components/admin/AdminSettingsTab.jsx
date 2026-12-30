import React, { useState } from 'react';
import { Save, Plus, X, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { saveStoreSettings } from '../../lib/settings';
import { uploadProductImage } from '../../lib/storage';

export default function AdminSettingsTab({ settings, setSettings }) {
  const [form, setForm] = useState({ ...settings });
  const [newCategory, setNewCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);

  const handleAddCategory = () => {
    const clean = newCategory.trim();
    if (!clean) return;
    if ((form.categories || []).includes(clean)) {
      toast.error('Category already exists');
      return;
    }
    setForm((prev) => ({
      ...prev,
      categories: [...(prev.categories || []), clean],
    }));
    setNewCategory('');
  };

  const handleRemoveCategory = (cat) => {
    setForm((prev) => ({
      ...prev,
      categories: (prev.categories || []).filter((c) => c !== cat),
    }));
  };

  const handleHeroUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    try {
      const res = await uploadProductImage(file, 'hero');
      setForm((prev) => ({ ...prev, heroImage: res.url }));
      toast.success('Hero image updated');
    } catch {
      toast.error('Failed to upload hero image');
    } finally {
      setUploadingHero(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await saveStoreSettings(form);
      setSettings(saved);
      toast.success('Store settings saved & live on storefront');
    } catch (err) {
      toast.error(err?.message || 'Failed to save store settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      {/* Announcement & Hero */}
      <div className="bg-white rounded-2xl border border-[#EAE5DF] p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[#2C302E]">
          Storefront Banner & Hero
        </h3>

        <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F3EFEA]">
          <span className="text-sm font-medium text-[#2C302E]">Show Announcement Bar</span>
          <input
            type="checkbox"
            checked={Boolean(form.announcementVisible)}
            onChange={(e) =>
              setForm({ ...form, announcementVisible: e.target.checked })
            }
            className="w-4 h-4 rounded text-[#4A6B5D] focus:ring-[#4A6B5D]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#2C302E] mb-1">
            Announcement Text
          </label>
          <input
            type="text"
            value={form.announcementText || ''}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Hero Headline
            </label>
            <input
              type="text"
              value={form.heroTitle || ''}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Hero Image URL or Upload
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.heroImage || ''}
                onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
              />
              <label className="px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#EAE5DF] cursor-pointer inline-flex items-center justify-center">
                {uploadingHero ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4 text-[#4A6B5D]" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleHeroUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#2C302E] mb-1">
            Hero Subtitle
          </label>
          <textarea
            rows={2}
            value={form.heroSubtitle || ''}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white rounded-2xl border border-[#EAE5DF] p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[#2C302E]">
          Catalog Categories
        </h3>
        <div className="flex flex-wrap gap-2">
          {(form.categories || []).map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3EFEA] text-xs font-medium text-[#2C302E]"
            >
              {cat}
              <button
                type="button"
                onClick={() => handleRemoveCategory(cat)}
                className="text-[#6B726E] hover:text-[#C07A60]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2 max-w-sm">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="New category name"
            className="flex-1 px-3.5 py-2 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
          />
          <button
            type="button"
            onClick={handleAddCategory}
            className="px-4 py-2 rounded-xl bg-[#F3EFEA] hover:bg-[#EAE5DF] text-sm font-medium inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      {/* Contact & Policies */}
      <div className="bg-white rounded-2xl border border-[#EAE5DF] p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[#2C302E]">
          Boutique Contact & Policies
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              WhatsApp Number (10 digits)
            </label>
            <input
              type="text"
              value={form.whatsappNumber || ''}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Opening Hours
            </label>
            <input
              type="text"
              value={form.openingHours || ''}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Shop Address
            </label>
            <input
              type="text"
              value={form.shopAddress || ''}
              onChange={(e) => setForm({ ...form, shopAddress: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Google Maps URL
            </label>
            <input
              type="url"
              value={form.googleMapsUrl || ''}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagramUrl || ''}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Return Policy
            </label>
            <textarea
              rows={2}
              value={form.returnPolicy || ''}
              onChange={(e) => setForm({ ...form, returnPolicy: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#2C302E] mb-1">
              Exchange Policy
            </label>
            <textarea
              rows={2}
              value={form.exchangePolicy || ''}
              onChange={(e) => setForm({ ...form, exchangePolicy: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAF8] border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#4A6B5D] hover:bg-[#3A554A] disabled:opacity-60 text-white text-sm font-medium shadow-soft"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving Settings...' : 'Save All Settings'}
        </button>
      </div>
    </form>
  );
}
