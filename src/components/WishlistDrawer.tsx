import React from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatCurrency } from '../lib/imageUtils';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function WishlistDrawer({ open, onClose, onSelectProduct }: WishlistDrawerProps) {
  const { wishlist, products, toggleWishlist, addToCart } = useStore();

  if (!open) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-xs">
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-stone-200 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Wishlist"
      >
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-4.5 h-4.5 text-[#9B0F1A]" />
            <h2 className="font-display text-lg font-semibold text-stone-900">Saved Wishlist</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-9 h-9 flex items-center justify-center text-stone-500 hover:text-stone-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-stone-100">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <Heart className="w-10 h-10 text-stone-300 mb-3" />
              <p className="font-display text-lg text-stone-900 mb-1">No saved pieces yet</p>
              <p className="text-sm text-stone-500 max-w-xs">
                Tap the heart icon on any product to keep a personal shortlist here.
              </p>
            </div>
          ) : (
            savedProducts.map((product) => {
              const price =
                product.salePrice > 0 && product.salePrice < product.price
                  ? product.salePrice
                  : product.price;
              return (
                <div key={product.id} className="py-4 flex gap-4">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="w-20 h-20 object-cover bg-stone-100 border border-stone-200 shrink-0 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(product);
                        }}
                        className="text-left text-sm font-semibold text-stone-900 hover:text-[#9B0F1A] line-clamp-2 cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleWishlist(product.id)}
                        aria-label="Remove from wishlist"
                        className="text-stone-400 hover:text-[#9B0F1A] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-stone-800 tabular-nums mt-1">
                      {formatCurrency(price)}
                    </p>
                    <button
                      type="button"
                      disabled={!product.inStock || product.stock <= 0}
                      onClick={() => {
                        addToCart(
                          product,
                          product.sizes[0] || 'Standard',
                          product.colors[0] || 'Signature',
                          1
                        );
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 text-white text-xs font-medium hover:bg-[#9B0F1A] disabled:opacity-45 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Move to Bag</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
