import React, { useEffect, useState } from 'react';
import { CheckCircle2, Package, Search, Truck } from 'lucide-react';
import { formatCurrency, formatFirestoreDate } from '../lib/imageUtils';
import { useStore } from '../context/StoreContext';
import type { OrderStatus, OrderTracking } from '../types/store';

interface TrackOrderViewProps {
  initialOrderNumber?: string;
}

const STEPS: OrderStatus[] = ['Pending', 'Confirmed', 'Preparing', 'Shipped', 'Delivered'];

export function TrackOrderView({ initialOrderNumber = '' }: TrackOrderViewProps) {
  const { orders, trackOrderByNumber } = useStore();
  const [queryNumber, setQueryNumber] = useState(initialOrderNumber);
  const [result, setResult] = useState<OrderTracking | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const performLookup = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setSearched(true);
    try {
      const tracking = await trackOrderByNumber(clean);
      setResult(tracking);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber) {
      setQueryNumber(initialOrderNumber);
      void performLookup(initialOrderNumber);
    }
  }, [initialOrderNumber]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(queryNumber);
  };

  const activeStepIndex = result ? STEPS.indexOf(result.status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9B0F1A] font-semibold">
          Order Verification
        </p>
        <h1 className="font-display text-3xl text-stone-900">Track Your Order</h1>
        <p className="text-sm text-stone-600">
          Enter your Glow &amp; Grace Studio order reference (for example <span className="font-mono">GG-482910</span>) to check live dispatch status.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-lg mx-auto flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryNumber}
            onChange={(e) => setQueryNumber(e.target.value.toUpperCase())}
            placeholder="GG-123456"
            className="w-full pl-10 pr-4 py-3 border border-stone-300 font-mono text-sm uppercase focus:outline-none focus:border-[#9B0F1A]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          {loading ? 'Checking...' : 'Track'}
        </button>
      </form>

      {/* Recent orders quick buttons for signed-in users */}
      {orders.length > 0 && (
        <div className="max-w-lg mx-auto">
          <p className="text-xs uppercase tracking-wider text-stone-500 font-semibold mb-2">
            Your Recent Orders
          </p>
          <div className="flex flex-wrap gap-2">
            {orders.slice(0, 5).map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => {
                  setQueryNumber(ord.orderNumber);
                  void performLookup(ord.orderNumber);
                }}
                className="px-3 py-1.5 border border-stone-300 bg-white hover:border-[#9B0F1A] text-xs font-mono text-stone-800 cursor-pointer"
              >
                {ord.orderNumber} · {ord.status}
              </button>
            ))}
          </div>
        </div>
      )}

      {searched && !loading && !result && (
        <div className="max-w-lg mx-auto border border-stone-200 bg-stone-50 p-6 text-center space-y-2">
          <Package className="w-8 h-8 text-stone-400 mx-auto" />
          <p className="text-sm font-semibold text-stone-900">No order found for {queryNumber}</p>
          <p className="text-xs text-stone-500">
            Double-check your order number from your confirmation receipt or sign in to view your
            order history.
          </p>
        </div>
      )}

      {result && (
        <div className="border border-stone-200 bg-white p-6 sm:p-8 space-y-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200">
            <div>
              <p className="text-xs uppercase tracking-widest text-stone-500">Order Reference</p>
              <h2 className="font-mono text-2xl font-semibold text-stone-900 mt-0.5">
                {result.orderNumber}
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Placed {formatFirestoreDate(result.createdAt)} · Estimated delivery:{' '}
                <span className="text-stone-900 font-medium">{result.estimatedDelivery}</span>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs uppercase tracking-widest text-stone-500">Status</p>
              <p
                className={`text-base font-semibold mt-0.5 ${
                  result.status === 'Cancelled'
                    ? 'text-stone-500'
                    : result.status === 'Delivered'
                      ? 'text-emerald-700'
                      : 'text-[#9B0F1A]'
                }`}
              >
                {result.status}
              </p>
              <p className="text-xs text-stone-600 tabular-nums mt-0.5">
                {result.itemCount} {result.itemCount === 1 ? 'item' : 'items'} ·{' '}
                {formatCurrency(result.totalAmount)}
              </p>
            </div>
          </div>

          {result.status === 'Cancelled' ? (
            <div className="p-4 bg-stone-50 border border-stone-200 text-sm text-stone-700">
              This order has been cancelled. Contact us on WhatsApp if you would like to place a
              new order.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              {STEPS.map((step, idx) => {
                const completed = activeStepIndex >= idx;
                return (
                  <div
                    key={step}
                    className={`p-3.5 border ${
                      completed
                        ? 'border-[#9B0F1A] bg-[#FDF3F4]/70'
                        : 'border-stone-200 bg-stone-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono text-stone-400">0{idx + 1}</span>
                      {completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#9B0F1A]" />
                      ) : (
                        <Truck className="w-4 h-4 text-stone-300" />
                      )}
                    </div>
                    <p
                      className={`text-sm font-semibold ${
                        completed ? 'text-stone-900' : 'text-stone-400'
                      }`}
                    >
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
