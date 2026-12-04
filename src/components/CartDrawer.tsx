import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatCurrency } from '../lib/imageUtils';
import { useStore } from '../context/StoreContext';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export function CartDrawer({ open, onClose, onCheckout }: CartDrawerProps) {
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart, settings } = useStore();

  if (!open) return null;

  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - cartSubtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-xs">
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-stone-200 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
      >
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4.5 h-4.5 text-[#9B0F1A]" />
            <h2 className="font-display text-lg font-semibold text-stone-900">Your Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 flex items-center justify-center text-stone-500 hover:text-stone-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 py-2.5 bg-[#FDF3F4] border-b border-stone-200 text-xs text-stone-700">
          {remainingForFreeShipping === 0 && cart.length > 0 ? (
            <span className="font-medium text-[#9B0F1A]">
              You qualify for complimentary nationwide shipping.
            </span>
          ) : (
            <span>
              Add{' '}
              <strong className="tabular-nums text-[#9B0F1A]">
                {formatCurrency(remainingForFreeShipping)}
              </strong>{' '}
              more for free standard shipping.
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-stone-100">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag className="w-10 h-10 text-stone-300 mb-3" />
              <p className="font-display text-lg text-stone-900 mb-1">Your bag is empty</p>
              <p className="text-sm text-stone-500 max-w-xs mb-6">
                Explore women&apos;s fashion, handbags, jewelry, watches, and botanical skincare.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-[#9B0F1A] text-white text-xs font-semibold hover:bg-[#820B15] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.cartKey} className="py-4 flex gap-4">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 object-cover bg-stone-100 border border-stone-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-stone-900 leading-snug line-clamp-2">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartKey)}
                      aria-label={`Remove ${item.name}`}
                      className="text-stone-400 hover:text-[#9B0F1A] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-stone-500 mt-1">
                    {item.selectedSize} · {item.selectedColor}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-stone-300 h-8">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartKey, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-full flex items-center justify-center text-stone-600 hover:bg-stone-50 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartKey, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-full flex items-center justify-center text-stone-600 hover:bg-stone-50 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-stone-900 tabular-nums">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-stone-200 bg-stone-50 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">Subtotal</span>
              <span className="text-lg font-semibold text-stone-900 tabular-nums">
                {formatCurrency(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-stone-500">
              Promo codes, Cash on Delivery, and courier options are selected at checkout.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onCheckout();
              }}
              className="w-full py-3 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
