import React, { useEffect, useState } from 'react';
import { LogOut, Package, Shield, User } from 'lucide-react';
import { formatCurrency, formatFirestoreDate } from '../lib/imageUtils';
import { useStore } from '../context/StoreContext';

interface AccountViewProps {
  onOpenAuth: () => void;
  onTrackOrder: (orderNumber: string) => void;
  onOpenAdmin: () => void;
}

export function AccountView({ onOpenAuth, onTrackOrder, onOpenAdmin }: AccountViewProps) {
  const { user, isAdmin, userProfile, orders, updateUserProfile, cancelPendingOrder, logout } =
    useStore();

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhone(userProfile.phone || '');
      setCity(userProfile.city || '');
      setAddress(userProfile.address || '');
      setPostalCode(userProfile.postalCode || '');
    }
  }, [userProfile]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <User className="w-12 h-12 text-stone-300 mx-auto" />
        <h1 className="font-display text-3xl text-stone-900">Your Studio Account</h1>
        <p className="text-sm text-stone-600">
          Sign in to manage your saved delivery address, view your complete order history, and
          sync your wishlist across devices.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="px-6 py-3 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] cursor-pointer"
        >
          Sign In / Register
        </button>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile({
        displayName,
        phone,
        city,
        address,
        postalCode,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="border-b border-stone-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9B0F1A] font-semibold mb-1">
            Customer Account
          </p>
          <h1 className="font-display text-3xl text-stone-900">
            Welcome, {userProfile?.displayName || user.displayName || 'Guest'}
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#9B0F1A] text-white text-xs font-semibold hover:bg-[#820B15] cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              <span>Open Admin Studio</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-stone-300 text-stone-700 text-xs font-semibold hover:border-stone-900 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Saved Delivery Profile */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSaveProfile}
            className="border border-stone-200 bg-white p-6 space-y-4"
          >
            <h2 className="font-display text-xl text-stone-900">Saved Delivery Details</h2>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 0000000"
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Postal Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Street Address
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Delivery Details'}
            </button>
          </form>
        </div>

        {/* Order History */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl text-stone-900">Order History ({orders.length})</h2>

          {orders.length === 0 ? (
            <div className="border border-stone-200 bg-stone-50 p-10 text-center space-y-2">
              <Package className="w-9 h-9 text-stone-300 mx-auto" />
              <p className="text-sm font-semibold text-stone-900">No orders placed yet</p>
              <p className="text-xs text-stone-500">
                Your confirmed purchases and live tracking codes will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div key={ord.id} className="border border-stone-200 bg-white p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
                    <div>
                      <p className="font-mono text-sm font-semibold text-stone-900">
                        {ord.orderNumber}
                      </p>
                      <p className="text-xs text-stone-500">
                        {formatFirestoreDate(ord.createdAt)} · {ord.shippingCity}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-semibold ${
                          ord.status === 'Cancelled'
                            ? 'text-stone-500'
                            : ord.status === 'Delivered'
                              ? 'text-emerald-700'
                              : 'text-[#9B0F1A]'
                        }`}
                      >
                        {ord.status}
                      </span>
                      <span className="text-sm font-semibold text-stone-900 tabular-nums">
                        {formatCurrency(ord.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {ord.items.map((item, i) => (
                      <div key={`${ord.id}-${i}`} className="flex items-center justify-between text-xs">
                        <span className="text-stone-700">
                          {item.name} ({item.selectedSize}, {item.selectedColor}) × {item.quantity}
                        </span>
                        <span className="text-stone-900 font-medium tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onTrackOrder(ord.orderNumber)}
                      className="px-3.5 py-1.5 bg-stone-900 text-white text-xs font-medium hover:bg-[#9B0F1A] cursor-pointer"
                    >
                      Track Order
                    </button>
                    {ord.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => void cancelPendingOrder(ord.id, ord.orderNumber)}
                        className="px-3.5 py-1.5 border border-stone-300 text-stone-700 text-xs font-medium hover:border-[#9B0F1A] hover:text-[#9B0F1A] cursor-pointer"
                      >
                        Cancel Pending Order
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
