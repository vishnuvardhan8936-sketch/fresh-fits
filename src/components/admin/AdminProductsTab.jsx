import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X, Search } from 'lucide-react';
import { toast } from 'sonner';
import { createProduct, updateProduct, deleteProduct } from '../../lib/products';
import { formatINR } from '../../utils/formatters';
import ProductFormModal from './ProductFormModal';

export default function AdminProductsTab({ products, setProducts, categories }) {
  const [search, setSearch] = useState('');
  const [modalProduct, setModalProduct] = useState(null); // null | {} | product
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveProduct = async (data) => {
    if (modalProduct?.id) {
      await updateProduct(modalProduct.id, data);
      setProducts((prev) =>
        prev.map((p) => (p.id === modalProduct.id ? { ...p, ...data } : p))
      );
      toast.success('Product updated');
    } else {
      const created = await createProduct(data);
      setProducts((prev) => [created, ...prev]);
      toast.success('New product added to catalog');
    }
  };

  const handleToggleStock = async (product) => {
    const nextStock = !product.inStock;
    try {
      await updateProduct(product.id, { inStock: nextStock });
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, inStock: nextStock } : p))
      );
      toast.success(`${product.name} marked ${nextStock ? 'In Stock' : 'Out of Stock'}`);
    } catch {
      toast.error('Failed to update stock status');
    }
  };

  const handleQuickPriceSave = async (product) => {
    const num = Number(priceDraft);
    if (!num || num <= 0) {
      toast.error('Enter a valid price');
      return;
    }
    try {
      await updateProduct(product.id, { price: num });
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, price: num } : p))
      );
      setEditingPriceId(null);
      toast.success('Price updated');
    } catch {
      toast.error('Failed to update price');
    }
  };

  const handleDelete = async (product) => {
    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setConfirmDelete(null);
      toast.success('Product removed');
    } catch {
      toast.error('Failed to delete product');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#6B726E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search catalog..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
          />
        </div>

        <button
          type="button"
          onClick={() => setModalProduct({})}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#4A6B5D] hover:bg-[#3A554A] text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE5DF] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F3EFEA] text-xs uppercase tracking-wider text-[#6B726E]">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Garment</th>
                <th className="px-4 py-3.5 font-semibold">Category</th>
                <th className="px-4 py-3.5 font-semibold">Price</th>
                <th className="px-4 py-3.5 font-semibold">Stock</th>
                <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE5DF]">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-[#FCFAF8]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.images?.[0]}
                        alt={product.name}
                        className="w-11 h-14 rounded-lg object-cover bg-[#F3EFEA] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-[#2C302E] truncate max-w-[200px]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#6B726E]">{product.fabric}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6B726E]">{product.category}</td>
                  <td className="px-4 py-3">
                    {editingPriceId === product.id ? (
                      <div className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          className="w-20 px-2 py-1 rounded-lg border border-[#4A6B5D] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleQuickPriceSave(product)}
                          className="p-1 text-[#4A6B5D]"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPriceId(null)}
                          className="p-1 text-[#6B726E]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceId(product.id);
                          setPriceDraft(String(product.price));
                        }}
                        title="Click to quick-edit price"
                        className="font-semibold text-[#2C302E] hover:text-[#4A6B5D] underline decoration-dotted underline-offset-4"
                      >
                        {formatINR(product.price)}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleStock(product)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        product.inStock
                          ? 'bg-[#4A6B5D]/12 text-[#4A6B5D]'
                          : 'bg-[#C07A60]/15 text-[#C07A60]'
                      }`}
                    >
                      {product.inStock ? 'In Stock' : 'Out of Stock'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setModalProduct(product)}
                        aria-label={`Edit ${product.name}`}
                        className="p-2 rounded-lg text-[#2C302E] hover:bg-[#F3EFEA]"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        className="p-2 rounded-lg text-[#C07A60] hover:bg-[#C07A60]/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalProduct !== null && (
        <ProductFormModal
          initialProduct={modalProduct}
          categories={categories}
          onClose={() => setModalProduct(null)}
          onSave={handleSaveProduct}
        />
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C302E]/40 backdrop-blur-xs"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-[#EAE5DF] p-6 max-w-sm w-full shadow-card"
          >
            <h3 className="font-serif text-lg font-semibold text-[#2C302E]">
              Remove "{confirmDelete.name}"?
            </h3>
            <p className="mt-2 text-sm text-[#6B726E]">
              This will permanently remove the garment from your catalog.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl border border-[#EAE5DF] text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(confirmDelete)}
                className="px-4 py-2 rounded-xl bg-[#C07A60] text-white text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
