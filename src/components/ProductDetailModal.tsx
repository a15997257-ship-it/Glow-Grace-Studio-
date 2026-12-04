import React, { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { formatCurrency, formatFirestoreDate, formatWhatsAppHref } from '../lib/imageUtils';
import { useStore } from '../context/StoreContext';
import type { Product, Review } from '../types/store';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onBuyNow: () => void;
  onRequireAuth: () => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onBuyNow,
  onRequireAuth,
}: ProductDetailModalProps) {
  const {
    user,
    addToCart,
    toggleWishlist,
    wishlist,
    fetchProductReviews,
    submitProductReview,
    hasLiveCatalog,
    settings,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedSize(product.sizes[0] || 'Standard');
    setSelectedColor(product.colors[0] || 'Signature');
    setQuantity(1);
    setImgError(false);
    setReviewError('');

    setReviewsLoading(true);
    void fetchProductReviews(product.id).then((list) => {
      setReviews(list);
      setReviewsLoading(false);
    });
  }, [product, fetchProductReviews]);

  if (!product) return null;

  const isSaved = wishlist.includes(product.id);
  const hasDiscount = product.salePrice > 0 && product.salePrice < product.price;
  const unitPrice = hasDiscount ? product.salePrice : product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;
  const available = product.inStock && product.stock > 0;

  const handleAddToCart = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
  };

  const handleBuyNowClick = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    onClose();
    onBuyNow();
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!commentInput.trim()) return;
    setSubmittingReview(true);
    setReviewError('');
    try {
      await submitProductReview(product.id, ratingInput, commentInput);
      setCommentInput('');
      const updated = await fetchProductReviews(product.id);
      setReviews(updated);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const whatsappUrl = formatWhatsAppHref(
    settings.whatsappNumber,
    `Hello Glow & Grace Studio, I would like to inquire about "${product.name}" (${formatCurrency(unitPrice)}).`
  );

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : (product.ratingAvg ?? 4.9).toFixed(1);

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="bg-white w-full max-w-5xl min-h-screen sm:min-h-0 sm:max-h-[92vh] overflow-y-auto border border-stone-200 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="sticky sm:absolute top-4 right-4 z-10 ml-auto mr-4 mt-4 sm:m-0 w-10 h-10 bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:text-stone-950 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Studio Product Media */}
          <div className="lg:col-span-6 bg-stone-50 p-6 sm:p-8 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-stone-200">
            <div className="aspect-[4/3] w-full bg-white border border-stone-200 overflow-hidden">
              {!imgError && product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-stone-100 via-[#FDF3F4] to-[#F8F1DF]">
                  <Sparkles className="w-10 h-10 text-[#9B0F1A]/60 mb-3" />
                  <span className="font-display text-lg text-stone-800">{product.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                <span className="uppercase tracking-widest text-[#9B0F1A] font-semibold">
                  {product.categoryName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums text-stone-700">
                  <Star className="w-3.5 h-3.5 fill-[#C69F4B] text-[#C69F4B]" />
                  {averageRating} ({reviews.length || product.reviewCount || 12} reviews)
                </span>
                <span aria-hidden="true">·</span>
                <span className={available ? 'text-emerald-700 font-medium' : 'text-stone-500'}>
                  {available ? `In Stock (${product.stock} available)` : 'Out of Stock'}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl text-stone-900 leading-tight">
                {product.name}
              </h2>

              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-semibold text-stone-900">
                  {formatCurrency(unitPrice)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-base text-stone-400 line-through">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="text-xs font-semibold text-[#9B0F1A] uppercase tracking-wider">
                      Save {discountPct}%
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm text-stone-600 leading-relaxed">{product.description}</p>

              {/* Size Selector */}
              {product.sizes.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-wider font-semibold text-stone-700 mb-2">
                    Select Size: <span className="text-stone-900">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          selectedSize === size
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white text-stone-700 border-stone-300 hover:border-stone-900'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              {product.colors.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-wider font-semibold text-stone-700 mb-2">
                    Select Shade / Finish: <span className="text-stone-900">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          selectedColor === color
                            ? 'bg-[#FDF3F4] text-[#9B0F1A] border-[#9B0F1A]'
                            : 'bg-white text-stone-700 border-stone-300 hover:border-stone-900'
                        }`}
                      >
                        {selectedColor === color && <Check className="w-3.5 h-3.5" />}
                        <span>{color}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & Purchase Actions */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-stone-300 h-11">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-10 h-full flex items-center justify-center text-stone-600 hover:bg-stone-50 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                      aria-label="Increase quantity"
                      className="w-10 h-full flex items-center justify-center text-stone-600 hover:bg-stone-50 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!available}
                    className="flex-1 h-11 px-5 border border-[#9B0F1A] text-[#9B0F1A] text-sm font-semibold hover:bg-[#FDF3F4] disabled:opacity-45 disabled:pointer-events-none transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleWishlist(product.id)}
                    aria-label="Save to wishlist"
                    className={`w-11 h-11 border flex items-center justify-center transition-colors cursor-pointer ${
                      isSaved
                        ? 'border-[#9B0F1A] text-[#9B0F1A] bg-[#FDF3F4]'
                        : 'border-stone-300 text-stone-600 hover:border-stone-900'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#9B0F1A]' : ''}`} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleBuyNowClick}
                    disabled={!available}
                    className="h-11 px-6 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    Buy Now
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-5 border border-stone-300 text-stone-800 text-sm font-medium hover:border-emerald-700 hover:text-emerald-800 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-700" />
                    <span>Ask on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-200 grid grid-cols-2 gap-4 text-xs text-stone-600">
              <div>
                <p className="font-semibold text-stone-900">Cash on Delivery</p>
                <p>Pay at your doorstep nationwide</p>
              </div>
              <div>
                <p className="font-semibold text-stone-900">Easy Returns</p>
                <p>7-day studio exchange guarantee</p>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="border-t border-stone-200 bg-stone-50/70 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <h3 className="font-display text-xl text-stone-900 mb-2">Customer Reviews</h3>
              <p className="text-sm text-stone-600 mb-5">
                Verified impressions from Glow &amp; Grace Studio shoppers.
              </p>

              <form onSubmit={handleReviewSubmit} className="space-y-3 bg-white border border-stone-200 p-4">
                <p className="text-xs uppercase tracking-wider font-semibold text-stone-700">
                  Write a Review
                </p>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingInput(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-4.5 h-4.5 ${
                          star <= ratingInput
                            ? 'fill-[#C69F4B] text-[#C69F4B]'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Share quality, fit, or delivery impressions..."
                  className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                />
                {reviewError && <p className="text-xs text-[#9B0F1A]">{reviewError}</p>}
                <button
                  type="submit"
                  disabled={submittingReview || !hasLiveCatalog}
                  className="px-4 py-2 bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 disabled:opacity-50 cursor-pointer"
                >
                  {!user
                    ? 'Sign In to Post Review'
                    : submittingReview
                      ? 'Submitting...'
                      : 'Submit Review'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {reviewsLoading ? (
                <p className="text-sm text-stone-500">Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <div className="bg-white border border-stone-200 p-6 text-sm text-stone-600">
                  Rated <strong className="text-stone-900">{averageRating} / 5.0</strong> across{' '}
                  {product.reviewCount || 12} studio orders. Be the first to leave a detailed note.
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="bg-white border border-stone-200 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm font-semibold text-stone-900">{rev.authorName}</span>
                      <span className="text-xs text-stone-400">
                        {formatFirestoreDate(rev.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating ? 'fill-[#C69F4B] text-[#C69F4B]' : 'text-stone-200'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-stone-700 leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
