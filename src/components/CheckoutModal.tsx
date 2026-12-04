import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Truck, X } from 'lucide-react';
import { formatCurrency } from '../lib/imageUtils';
import { useStore } from '../context/StoreContext';
import type { DeliveryMethod, Order, PaymentMethod } from '../types/store';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  onTrackOrder: (orderNumber: string) => void;
}

export function CheckoutModal({ open, onClose, onTrackOrder }: CheckoutModalProps) {
  const {
    user,
    userProfile,
    cart,
    cartSubtotal,
    offers,
    settings,
    signInWithGoogle,
    placeOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('standard');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedback, setPromoFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (userProfile) {
      setCustomerName((prev) => prev || userProfile.displayName || '');
      setCustomerPhone((prev) => prev || userProfile.phone || '');
      setCustomerEmail((prev) => prev || userProfile.email || user?.email || '');
      setShippingCity((prev) => prev || userProfile.city || '');
      setShippingAddress((prev) => prev || userProfile.address || '');
      setPostalCode((prev) => prev || userProfile.postalCode || '');
    } else if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
    }
  }, [open, user, userProfile]);

  if (!open) return null;

  const activeOffer = offers.find(
    (o) => o.active && o.code === appliedPromo && cartSubtotal >= o.minOrderAmount
  );
  const discountAmount = activeOffer
    ? Math.round((cartSubtotal * activeOffer.discountPercent) / 100)
    : 0;
  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const shippingFee =
    deliveryMethod === 'express'
      ? settings.expressShippingFee
      : discountedSubtotal >= settings.freeShippingThreshold
        ? 0
        : settings.standardShippingFee;
  const totalAmount = discountedSubtotal + shippingFee;

  const handleApplyPromo = () => {
    const clean = promoInput.trim().toUpperCase();
    const match = offers.find((o) => o.active && o.code === clean);
    if (!match) {
      setAppliedPromo('');
      setPromoFeedback('Promo code is invalid or expired.');
      return;
    }
    if (cartSubtotal < match.minOrderAmount) {
      setAppliedPromo('');
      setPromoFeedback(
        `Minimum order of ${formatCurrency(match.minOrderAmount)} required for ${match.code}.`
      );
      return;
    }
    setAppliedPromo(match.code);
    setPromoFeedback(`Applied ${match.code} (${match.discountPercent}% off).`);
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user) {
      setError('Please sign in with Google above to complete your order.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !shippingCity.trim() || !shippingAddress.trim()) {
      setError('Please complete all required delivery fields.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        customerName,
        customerEmail,
        customerPhone,
        shippingCity,
        shippingAddress,
        postalCode,
        deliveryNotes,
        paymentMethod,
        deliveryMethod,
        promoCode: appliedPromo,
      });
      setConfirmedOrder(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order could not be placed. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Secure Checkout"
    >
      <div className="bg-white w-full max-w-4xl min-h-screen sm:min-h-0 sm:max-h-[92vh] overflow-y-auto border border-stone-200 shadow-2xl relative">
        <div className="sticky top-0 z-10 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#9B0F1A]" />
            <h2 className="font-display text-xl text-stone-900">
              {confirmedOrder ? 'Order Confirmed' : 'Secure Studio Checkout'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="w-9 h-9 flex items-center justify-center text-stone-500 hover:text-stone-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-6">
            <CheckCircle2 className="w-14 h-14 text-emerald-700 mx-auto" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#A88332] font-semibold mb-1">
                Thank You for Shopping With Us
              </p>
              <h3 className="font-display text-3xl text-stone-900">
                Order #{confirmedOrder.orderNumber} Confirmed
              </h3>
              <p className="text-sm text-stone-600 mt-2">
                We are preparing your parcel for dispatch to {confirmedOrder.shippingCity}. Save your
                tracking number below to check delivery progress anytime.
              </p>
            </div>

            <div className="bg-stone-50 border border-stone-200 p-5 text-left space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Order Reference</span>
                <span className="font-mono font-semibold text-stone-900">
                  {confirmedOrder.orderNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Payment Method</span>
                <span className="font-medium text-stone-900 uppercase">
                  {confirmedOrder.paymentMethod === 'cod'
                    ? 'Cash on Delivery'
                    : confirmedOrder.paymentMethod === 'bank_transfer'
                      ? 'Bank Transfer / Wallet'
                      : 'Card'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Total Amount</span>
                <span className="font-semibold text-[#9B0F1A] tabular-nums">
                  {formatCurrency(confirmedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  const num = confirmedOrder.orderNumber;
                  handleClose();
                  onTrackOrder(num);
                }}
                className="px-6 py-3 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] cursor-pointer"
              >
                Track Order Progress
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-3 border border-stone-300 text-stone-800 text-sm font-medium hover:bg-stone-50 cursor-pointer"
              >
                Return to Store
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Customer & Payment Form */}
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-6 border-b lg:border-b-0 lg:border-r border-stone-200">
              {!user && (
                <div className="bg-[#FDF3F4] border border-[#9B0F1A]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-stone-900">
                      Sign in required for secure order history
                    </p>
                    <p className="text-xs text-stone-600">
                      Your cart stays intact when signing in with Google.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setError('');
                      try {
                        await signInWithGoogle();
                      } catch (err) {
                        setError(
                          err instanceof Error ? err.message : 'Unable to sign in. Please try again.'
                        );
                      }
                    }}
                    className="px-4 py-2 bg-[#9B0F1A] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign In with Google
                  </button>
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900 mb-3">
                  1. Delivery Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ayesha Khan"
                      className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      placeholder="Lahore / Karachi / Islamabad"
                      className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="House, street, sector or block"
                      className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="54000"
                      className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Delivery Note
                    </label>
                    <input
                      type="text"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="Call before arriving"
                      className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900 mb-3">
                  2. Delivery Speed
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('standard')}
                    className={`p-3.5 border text-left transition-colors cursor-pointer ${
                      deliveryMethod === 'standard'
                        ? 'border-[#9B0F1A] bg-[#FDF3F4]'
                        : 'border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <div className="flex items-center justify-between text-sm font-semibold text-stone-900">
                      <span className="flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-[#9B0F1A]" />
                        Standard Courier
                      </span>
                      <span className="tabular-nums">
                        {discountedSubtotal >= settings.freeShippingThreshold
                          ? 'Free'
                          : formatCurrency(settings.standardShippingFee)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1">3–5 business days nationwide</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('express')}
                    className={`p-3.5 border text-left transition-colors cursor-pointer ${
                      deliveryMethod === 'express'
                        ? 'border-[#9B0F1A] bg-[#FDF3F4]'
                        : 'border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <div className="flex items-center justify-between text-sm font-semibold text-stone-900">
                      <span className="flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-[#A88332]" />
                        Express Priority
                      </span>
                      <span className="tabular-nums">
                        {formatCurrency(settings.expressShippingFee)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1">1–2 business days priority</p>
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900 mb-3">
                  3. Payment Option
                </h3>
                <div className="space-y-2">
                  {[
                    {
                      id: 'cod' as const,
                      title: 'Cash on Delivery (COD)',
                      desc: 'Pay in cash upon parcel arrival at your doorstep.',
                    },
                    {
                      id: 'bank_transfer' as const,
                      title: 'Bank Transfer / JazzCash / Easypaisa',
                      desc: 'Receive IBAN & mobile wallet details immediately on confirmation.',
                    },
                    {
                      id: 'card' as const,
                      title: 'Credit / Debit Card (POS on Delivery)',
                      desc: 'Request mobile card terminal upon delivery where available.',
                    },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPaymentMethod(option.id)}
                      className={`w-full p-3.5 border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                        paymentMethod === option.id
                          ? 'border-[#9B0F1A] bg-[#FDF3F4]'
                          : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-[#9B0F1A] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{option.title}</p>
                        <p className="text-xs text-stone-500">{option.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Order Summary */}
            <div className="lg:col-span-5 bg-stone-50 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">
                  Order Summary ({cart.length})
                </h3>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.cartKey} className="flex items-center gap-3 text-sm">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 object-cover border border-stone-200 bg-white shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-stone-900 truncate">{item.name}</p>
                        <p className="text-xs text-stone-500">
                          {item.selectedSize} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold text-stone-900 tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Promo Code */}
                <div className="pt-4 border-t border-stone-200">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                    Promo / Offer Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Try GLOW15"
                      className="flex-1 bg-white border border-stone-300 px-3 py-2 text-sm uppercase focus:outline-none focus:border-[#9B0F1A]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-4 py-2 bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {promoFeedback && (
                    <p
                      className={`text-xs mt-1.5 ${
                        appliedPromo ? 'text-emerald-700 font-medium' : 'text-[#9B0F1A]'
                      }`}
                    >
                      {promoFeedback}
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="pt-4 border-t border-stone-200 space-y-2 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatCurrency(cartSubtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Discount ({appliedPromo})</span>
                      <span className="tabular-nums">-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-600">
                    <span>Shipping</span>
                    <span className="tabular-nums">
                      {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-stone-300 flex justify-between text-base font-semibold text-stone-900">
                    <span>Total Payable</span>
                    <span className="text-[#9B0F1A] tabular-nums">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {error && (
                  <div className="p-3 bg-[#FDF3F4] border border-[#9B0F1A]/30 text-xs text-[#9B0F1A]">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || cart.length === 0 || !user}
                  className="w-full py-3.5 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting ? 'Placing Order...' : `Confirm Order · ${formatCurrency(totalAmount)}`}
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-stone-500">
                  <ShieldCheck className="w-4 h-4 text-[#A88332]" />
                  <span>Encrypted checkout &amp; instant tracking number</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
