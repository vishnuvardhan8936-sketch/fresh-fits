import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Package,
  MessageSquare,
  Settings,
  LayoutDashboard,
  ExternalLink,
  AlertTriangle,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { fetchInquiries } from '../lib/inquiries';
import { formatINR, isToday } from '../utils/formatters';
import AdminProductsTab from '../components/admin/AdminProductsTab';
import AdminInquiriesTab from '../components/admin/AdminInquiriesTab';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'inquiries', label: 'Inquiries', icon: MessageSquare },
  { id: 'settings', label: 'Store Settings', icon: Settings },
];

export default function AdminDashboard() {
  const { logout, isDemoMode, user } = useAuth();
  const { products, setProducts, settings, setSettings } = useStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [inquiries, setInquiries] = useState([]);
  const [demoBannerDismissed, setDemoBannerDismissed] = useState(false);

  useEffect(() => {
    fetchInquiries()
      .then(setInquiries)
      .catch((err) => console.error('Failed to load inquiries:', err));
  }, []);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const availableProducts = products.filter((p) => p.inStock).length;
    const outOfStock = totalProducts - availableProducts;
    const todaysInquiries = inquiries.filter((i) => isToday(i.createdAt)).length;
    const uniquePhones = new Set(inquiries.map((i) => i.phone).filter(Boolean));
    return {
      totalProducts,
      availableProducts,
      outOfStock,
      todaysInquiries,
      totalCustomers: uniquePhones.size,
    };
  }, [products, inquiries]);

  // 7-day inquiry activity chart built from actual inquiry timestamps
  const activityData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
      const count = inquiries.filter((inq) => {
        const dt = inq.createdAt?.toDate ? inq.createdAt.toDate() : new Date(inq.createdAt);
        return (
          !Number.isNaN(dt.getTime()) &&
          dt.getDate() === d.getDate() &&
          dt.getMonth() === d.getMonth() &&
          dt.getFullYear() === d.getFullYear()
        );
      }).length;
      days.push({ label, count });
    }
    return days;
  }, [inquiries]);

  const maxCount = Math.max(1, ...activityData.map((d) => d.count));

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#FCFAF8] text-[#2C302E]">
      {/* Demo Mode Banner */}
      {isDemoMode && !demoBannerDismissed && (
        <div className="bg-[#F3EFEA] border-b border-[#EAE5DF] px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#2C302E]">
            <AlertTriangle className="w-4 h-4 text-[#C07A60] shrink-0" />
            <span>
              <strong>Local Demo Mode:</strong> Changes are persisted in browser localStorage,
              not Firebase. Configure <code className="font-mono">.env</code> to connect cloud
              Firestore & Storage.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDemoBannerDismissed(true)}
            aria-label="Dismiss demo notice"
            className="p-1 text-[#6B726E] hover:text-[#2C302E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#EAE5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo variant="horizontal" size="sm" />
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-[#F3EFEA] text-[11px] font-medium text-[#4A6B5D]">
              Owner Studio
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAE5DF] text-xs font-medium text-[#2C302E] hover:bg-[#F3EFEA]"
            >
              View Storefront
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3EFEA] hover:bg-[#EAE5DF] text-xs font-medium text-[#2C302E]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Mobile-first Tab Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-[#EAE5DF]">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#4A6B5D] text-white shadow-soft'
                    : 'bg-white border border-[#EAE5DF] text-[#6B726E] hover:text-[#2C302E]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#4A6B5D] font-medium">
                Signed in as {user?.email}
              </p>
              <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#2C302E]">
                Boutique Overview
              </h1>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'Total Products', value: stats.totalProducts },
                { label: 'Available', value: stats.availableProducts },
                { label: 'Out of Stock', value: stats.outOfStock },
                { label: "Today's Inquiries", value: stats.todaysInquiries },
                { label: 'Saved Customers', value: stats.totalCustomers },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl border border-[#EAE5DF] p-5"
                >
                  <p className="text-xs text-[#6B726E]">{stat.label}</p>
                  <p className="mt-2 font-serif text-3xl font-semibold text-[#2C302E]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Inquiry Activity Chart */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EAE5DF] p-6">
                <h2 className="font-serif text-lg font-semibold text-[#2C302E]">
                  7-Day Inquiry Activity
                </h2>
                <p className="text-xs text-[#6B726E] mt-0.5">
                  Based on recorded customer inquiries
                </p>
                <div className="mt-6 h-40 flex items-end justify-between gap-2">
                  {activityData.map((d) => (
                    <div key={d.label} className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-[11px] font-medium text-[#2C302E]">
                        {d.count}
                      </span>
                      <div className="w-full bg-[#F3EFEA] rounded-t-lg h-24 flex items-end overflow-hidden">
                        <div
                          style={{ height: `${Math.max(8, (d.count / maxCount) * 100)}%` }}
                          className="w-full bg-[#4A6B5D] rounded-t-lg transition-all duration-500"
                        />
                      </div>
                      <span className="text-[11px] text-[#6B726E]">{d.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Inquiries */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EAE5DF] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-lg font-semibold text-[#2C302E]">
                    Recent Inquiries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="text-xs font-medium text-[#4A6B5D] hover:underline"
                  >
                    View All
                  </button>
                </div>
                {inquiries.length === 0 ? (
                  <p className="text-sm text-[#6B726E] py-6">No inquiries recorded yet.</p>
                ) : (
                  <div className="divide-y divide-[#EAE5DF]">
                    {inquiries.slice(0, 4).map((inq) => (
                      <div
                        key={inq.id}
                        className="py-3 flex items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[#2C302E]">{inq.customerName}</p>
                          <p className="text-xs text-[#6B726E]">
                            +91 {inq.phone} • {(inq.items || []).length} item(s)
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-[#2C302E]">
                            {formatINR(inq.totalPrice)}
                          </p>
                          <span className="text-[11px] text-[#4A6B5D]">
                            {inq.status || 'New'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recently Added Products & Quick Actions */}
            <div className="bg-white rounded-2xl border border-[#EAE5DF] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#2C302E]">
                  Quick Actions
                </h2>
                <p className="text-xs text-[#6B726E] mt-0.5">
                  Manage inventory, pricing, and store details from any device.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="px-4 py-2.5 rounded-xl bg-[#4A6B5D] text-white text-xs font-medium"
                >
                  Manage Products
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="px-4 py-2.5 rounded-xl bg-[#F3EFEA] text-[#2C302E] text-xs font-medium"
                >
                  Edit Store Settings
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <AdminProductsTab
            products={products}
            setProducts={setProducts}
            categories={settings?.categories || ['Shirts', 'Kurtas', 'T-Shirts', 'Trousers', 'Festive']}
          />
        )}

        {activeTab === 'inquiries' && (
          <AdminInquiriesTab inquiries={inquiries} setInquiries={setInquiries} />
        )}

        {activeTab === 'settings' && (
          <AdminSettingsTab settings={settings} setSettings={setSettings} />
        )}
      </div>
    </div>
  );
}
