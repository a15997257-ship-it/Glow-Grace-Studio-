import React, { useState } from 'react';
import { Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { formatCurrency } from '../lib/imageUtils';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onBuyNow?: (product: Product) => void;
}

export function ProductCard({ product, onSelect, onBuyNow }: ProductCardProps) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [imgError, setImgError] = useState(false);

  const isSaved = wishlist.includes(product.id);
  const hasDiscount = product.salePrice > 0 && product.salePrice < product.price;
  const displayPrice = hasDiscount ? product.salePrice : product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;

  const statusTag = !product.inStock || product.stock <= 0
    ? 'Out of Stock'
    : hasDiscount
      ? `Save ${discountPct}%`
      : product.isNewArrival
        ? 'New Arrival'
        : product.isBestSeller
          ? 'Best Seller'
          : 'In Stock';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultSize = product.sizes[0] || 'Standard';
    const defaultColor = product.colors[0] || 'Signature';
    addToCart(product, defaultSize, defaultColor, 1);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onBuyNow) {
      onBuyNow(product);
    } else {
      onSelect(product);
    }
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    void toggleWishlist(product.id);
  };

  return (
    <article
      onClick={() => onSelect(product)}
      className="group bg-white border border-stone-200 hover:border-[#C69F4B]/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col cursor-pointer"
    >
      <div className="relative aspect-[4/3] w-full bg-stone-100 overflow-hidden">
        {!imgError && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-stone-100 via-[#FDF3F4] to-[#F8F1DF]">
            <Sparkles className="w-7 h-7 text-[#9B0F1A]/60 mb-2" />
            <span className="font-display text-sm text-stone-700 line-clamp-2">
              {product.name}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-white/95 border border-stone-200 transition-colors cursor-pointer ${
            isSaved ? 'text-[#9B0F1A]' : 'text-stone-500 hover:text-[#9B0F1A]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#9B0F1A]' : ''}`} />
        </button>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-stone-500 mb-1.5">
            <span className="uppercase tracking-wider truncate">{product.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`whitespace-nowrap shrink-0 font-medium ${
                !product.inStock || product.stock <= 0
                  ? 'text-stone-400'
                  : hasDiscount
                    ? 'text-[#9B0F1A]'
                    : 'text-[#A88332]'
              }`}
            >
              {statusTag}
            </span>
          </div>

          <h3 className="text-[15px] sm:text-base font-semibold text-stone-900 leading-snug line-clamp-2 group-hover:text-[#9B0F1A] transition-colors">
            {product.name}
          </h3>
        </div>

        <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-[15px] font-semibold text-stone-900">
              {formatCurrency(displayPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-stone-400 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!product.inStock || product.stock <= 0}
              aria-label={`Add ${product.name} to bag`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-stone-300 text-stone-800 hover:border-stone-900 disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!product.inStock || product.stock <= 0}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold bg-[#9B0F1A] text-white hover:bg-[#820B15] disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
