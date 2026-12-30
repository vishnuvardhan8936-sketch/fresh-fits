import React, { useMemo, useState } from 'react';
import {
  Search,
  Phone,
  MessageCircle,
  Download,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { updateInquiryStatus } from '../../lib/inquiries';
import { exportInquiriesToCSV, formatDateTime, formatINR } from '../../utils/formatters';

const STATUS_FILTERS = ['All', 'New', 'Contacted', 'Completed'];
const PAGE_SIZE = 8;

export default function AdminInquiriesTab({ inquiries, setInquiries }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedInquiry, setSelectedInquiry] = useState(null);

  const filtered = useMemo(() => {
    let list = [...inquiries];
    if (statusFilter !== 'All') {
      list = list.filter((i) => (i.status || 'New') === statusFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          (i.customerName || '').toLowerCase().includes(q) ||
          (i.phone || '').includes(q) ||
          (i.city || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [inquiries, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await updateInquiryStatus(id, nextStatus);
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === id ? { ...inq, status: nextStatus } : inq))
      );
      if (selectedInquiry?.id === id) {
        setSelectedInquiry((prev) => ({ ...prev, status: nextStatus }));
      }
      toast.success(`Status updated to ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                statusFilter === st
                  ? 'bg-[#4A6B5D] text-white'
                  : 'bg-white border border-[#EAE5DF] text-[#6B726E] hover:text-[#2C302E]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-[#6B726E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Name, phone, city..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#EAE5DF] text-sm focus:outline-none focus:border-[#4A6B5D]"
            />
          </div>

          <button
            type="button"
            onClick={() => exportInquiriesToCSV(filtered)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#EAE5DF] hover:border-[#4A6B5D] text-xs font-medium text-[#2C302E]"
          >
            <Download className="w-3.5 h-3.5 text-[#4A6B5D]" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE5DF] overflow-hidden">
        {paginated.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#6B726E]">
            No customer inquiries match this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F3EFEA] text-xs uppercase tracking-wider text-[#6B726E]">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Date</th>
                  <th className="px-4 py-3.5 font-semibold">Customer</th>
                  <th className="px-4 py-3.5 font-semibold">Items</th>
                  <th className="px-4 py-3.5 font-semibold">Total</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5DF]">
                {paginated.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[#FCFAF8]">
                    <td className="px-4 py-3 text-xs text-[#6B726E] whitespace-nowrap">
                      {formatDateTime(inq.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#2C302E]">{inq.customerName}</p>
                      <p className="text-xs text-[#6B726E]">
                        +91 {inq.phone} {inq.city ? `• ${inq.city}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#2C302E]">
                      {(inq.items || []).map((item, idx) => (
                        <div key={idx}>
                          {item.name} ({item.size} × {item.quantity})
                        </div>
                      ))}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#2C302E] whitespace-nowrap">
                      {formatINR(inq.totalPrice)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={inq.status || 'New'}
                        onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg bg-[#F3EFEA] border border-[#EAE5DF] text-xs font-medium text-[#2C302E] focus:outline-none"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <a
                          href={`tel:+91${inq.phone}`}
                          aria-label={`Call ${inq.customerName}`}
                          className="p-2 rounded-lg text-[#2C302E] hover:bg-[#F3EFEA]"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                        <a
                          href={`https://wa.me/91${inq.phone}?text=${encodeURIComponent(
                            `Hi ${inq.customerName}, thank you for your inquiry at Fresh Fits!`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${inq.customerName}`}
                          className="p-2 rounded-lg text-[#2E8B57] hover:bg-[#2E8B57]/10"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setSelectedInquiry(inq)}
                          aria-label="View inquiry details"
                          className="p-2 rounded-lg text-[#4A6B5D] hover:bg-[#F3EFEA]"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-4 py-3 bg-[#FCFAF8] border-t border-[#EAE5DF] flex items-center justify-between text-xs text-[#6B726E]">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-1.5 rounded-lg border border-[#EAE5DF] disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded-lg border border-[#EAE5DF] disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedInquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C302E]/40 backdrop-blur-xs"
          onClick={() => setSelectedInquiry(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-[#EAE5DF] p-6 max-w-md w-full shadow-card space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-[#2C302E]">
                Inquiry Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="p-1.5 rounded-full bg-[#F3EFEA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-sm space-y-1">
              <p className="font-semibold text-[#2C302E]">{selectedInquiry.customerName}</p>
              <p className="text-[#6B726E]">+91 {selectedInquiry.phone}</p>
              {selectedInquiry.city && <p className="text-[#6B726E]">{selectedInquiry.city}</p>}
              <p className="text-xs text-[#6B726E]">
                {formatDateTime(selectedInquiry.createdAt)}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FCFAF8] border border-[#EAE5DF] space-y-2 text-xs">
              {(selectedInquiry.items || []).map((item, i) => (
                <div key={i} className="flex justify-between">
                  <span>
                    {item.name} ({item.size} × {item.quantity})
                  </span>
                  <span className="font-semibold">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#EAE5DF] flex justify-between font-semibold text-sm">
                <span>Total</span>
                <span>{formatINR(selectedInquiry.totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
