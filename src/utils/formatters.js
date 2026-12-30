export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function calcDiscount(sellingPrice, mrp) {
  const price = Number(sellingPrice) || 0;
  const original = Number(mrp) || 0;
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = value?.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function isToday(value) {
  if (!value) return false;
  const date = value?.toDate ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  return (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

export function buildWhatsAppInquiryUrl({ whatsappNumber, customerName, phone, city, items, totalPrice }) {
  const cleanNumber = String(whatsappNumber || '919876543210').replace(/\D/g, '');
  const targetNumber = cleanNumber.startsWith('91') && cleanNumber.length === 12
    ? cleanNumber
    : `91${cleanNumber.slice(-10)}`;

  const productLines = items
    .map(
      (item) =>
        `${item.name}\nSize: ${item.size}\nQuantity: ${item.quantity}\nPrice: ₹${Number(
          item.price * item.quantity
        ).toLocaleString('en-IN')}`
    )
    .join('\n\n');

  const message = `Hi Fresh Fits!

I would like to enquire about these products.

Customer: ${customerName}
Phone: ${phone}
Location: ${city || 'Not specified'}

Products:
${productLines}

Total: ₹${Number(totalPrice).toLocaleString('en-IN')}

Thank you!`;

  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
}

export function exportInquiriesToCSV(inquiries) {
  const headers = ['Date', 'Customer Name', 'Phone', 'City', 'Products', 'Total (INR)', 'Status'];
  const rows = inquiries.map((inq) => {
    const itemsText = (inq.items || [])
      .map((i) => `${i.name} (${i.size} x${i.quantity})`)
      .join(' | ');
    return [
      formatDateTime(inq.createdAt),
      inq.customerName || '',
      inq.phone || '',
      inq.city || '',
      itemsText,
      inq.totalPrice || 0,
      inq.status || 'New',
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `fresh-fits-inquiries-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
