import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import {
  BRAND_LOGO_URL,
  HERO_BANNER_IMAGE,
  INITIAL_TESTIMONIALS,
} from '../data/seedCatalog';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { ProductCard } from './ProductCard';

type CollectionTab = 'all' | 'new' | 'trending' | 'bestsellers' | 'offers';

interface HomeViewProps {
  onSelectProduct: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onExploreCategory: (categorySlug: string) => void;
  onTrackOrder: () => void;
}

export function HomeView({
  onSelectProduct,
  onBuyNow,
  onExploreCategory,
  onTrackOrder,
}: HomeViewProps) {
  const { categories, products, offers } = useStore();
  const [activeTab, setActiveTab] = useState<CollectionTab>('all');

  const curatedProducts = useMemo(() => {
    switch (activeTab) {
      case 'new':
        return products.filter((p) => p.isNewArrival).slice(0, 6);
      case 'trending':
        return products.filter((p) => p.isTrending).slice(0, 6);
      case 'bestsellers':
        return products.filter((p) => p.isBestSeller).slice(0, 6);
      case 'offers':
        return products
          .filter((p) => p.isSpecialOffer || (p.salePrice > 0 && p.salePrice < p.price))
          .slice(0, 6);
      default:
        return products.slice(0, 6);
    }
  }, [products, activeTab]);

  const primaryOffer = offers.find((o) => o.active) || offers[0];

  return (
    <div>
      {/* 1. Storefront Hero Welcome Banner */}
      <section className="border-b border-stone-200 bg-gradient-to-b from-[#FDF3F4]/40 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
          <button
            type="button"
            onClick={() => onExploreCategory('all')}
            aria-label="Glow & Grace Studio — Beauty for Every You — Shop Now"
            className="block w-full overflow-hidden border border-[#D7B971]/60 bg-white shadow-sm cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B0F1A]"
          >
            <div className="w-full aspect-[16/6] sm:aspect-[22/5] overflow-hidden bg-[#FDF3F4]">
              <img
                src={HERO_BANNER_IMAGE}
                alt="Glow & Grace Studio — Beauty for Every You"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[50%_44%] transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </div>
          </button>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl text-stone-900 leading-tight text-balance">
                Glow &amp; Grace Studio — Beauty for Every You
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Curated women&apos;s clothing, handbags, footwear, jewelry, watches, skincare, and lifestyle essentials.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onExploreCategory('all')}
                className="px-6 py-2.5 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onTrackOrder}
                className="px-5 py-2.5 border border-stone-300 bg-white text-stone-800 text-sm font-medium hover:border-stone-900 transition-colors whitespace-nowrap cursor-pointer"
              >
                Track Your Order
              </button>
            </div>
          </div>

          {/* 4-Column Service & Trust Strip below hero banner */}
          <div className="mt-8 pt-7 border-t border-stone-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#9B0F1A] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-stone-900">Fast Nationwide Delivery</p>
                <p className="text-xs text-stone-500">Free shipping on qualifying orders</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#9B0F1A] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-stone-900">Cash on Delivery &amp; Safe Pay</p>
                <p className="text-xs text-stone-500">Flexible payment options at checkout</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#A88332] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-stone-900">Curated Daily Arrivals</p>
                <p className="text-xs text-stone-500">Fresh styles added across 10 collections</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="w-5 h-5 text-[#A88332] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-stone-900">7-Day Easy Exchange</p>
                <p className="text-xs text-stone-500">Responsive WhatsApp concierge care</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category (All 10 Categories) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-b border-stone-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A88332] font-semibold mb-1.5">
              Curated Departments
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-stone-900">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onExploreCategory('all')}
            className="text-sm font-semibold text-[#9B0F1A] hover:underline inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onExploreCategory(cat.slug)}
              className="group text-left bg-white border border-stone-200 hover:border-[#9B0F1A] p-3.5 transition-all hover:-translate-y-0.5 cursor-pointer flex items-center gap-3"
            >
              <img
                src={cat.imageUrl || HERO_BANNER_IMAGE}
                alt={cat.name}
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-cover border border-stone-200 bg-stone-100 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-stone-900 group-hover:text-[#9B0F1A] leading-tight line-clamp-2">
                  {cat.name}
                </p>
                <p className="text-xs text-stone-500 mt-0.5">Explore</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured Collection Explorer (New Arrivals / Trending / Best Sellers / Special Offers) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-b border-stone-200">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#9B0F1A] font-semibold mb-1.5">
              Studio Showcase
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-stone-900">
              Signature Collections
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Collection filters"
            className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 border border-stone-200"
          >
            {[
              { id: 'all' as const, label: 'Featured' },
              { id: 'new' as const, label: 'New Arrivals' },
              { id: 'trending' as const, label: 'Trending' },
              { id: 'bestsellers' as const, label: 'Best Sellers' },
              { id: 'offers' as const, label: 'Special Offers' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-[#9B0F1A] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {curatedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onBuyNow={onBuyNow}
            />
          ))}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() =>
              onExploreCategory(
                activeTab === 'new'
                  ? 'new-arrivals'
                  : activeTab === 'bestsellers'
                    ? 'best-sellers'
                    : 'all'
              )
            }
            className="px-7 py-3 border border-stone-900 text-stone-900 text-sm font-semibold hover:bg-stone-900 hover:text-white transition-colors cursor-pointer"
          >
            View All Products
          </button>
        </div>
      </section>

      {/* 4. Special Offer & Customer Stories */}
      <section className="bg-stone-50/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
          {primaryOffer && (
            <div className="bg-white border border-[#D7B971]/60 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-3 flex justify-center">
                <img
                  src={BRAND_LOGO_URL}
                  alt="Glow & Grace Studio Emblem"
                  referrerPolicy="no-referrer"
                  className="w-36 h-36 object-contain"
                />
              </div>
              <div className="lg:col-span-6 space-y-2 text-center lg:text-left">
                <p className="text-xs uppercase tracking-[0.2em] text-[#9B0F1A] font-semibold">
                  Special Studio Offer · {primaryOffer.discountPercent}% Off
                </p>
                <h3 className="font-display text-2xl sm:text-3xl text-stone-900">
                  {primaryOffer.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {primaryOffer.description}
                </p>
              </div>
              <div className="lg:col-span-3 flex flex-col items-center lg:items-end gap-3">
                <div className="px-5 py-2.5 bg-[#FDF3F4] border border-dashed border-[#9B0F1A] font-mono text-base font-semibold text-[#9B0F1A] tracking-wider">
                  {primaryOffer.code}
                </div>
                <button
                  type="button"
                  onClick={() => onExploreCategory('special-offers')}
                  className="px-5 py-2.5 bg-[#9B0F1A] text-white text-xs font-semibold hover:bg-[#820B15] transition-colors cursor-pointer"
                >
                  Shop Special Offers
                </button>
              </div>
            </div>
          )}

          {/* Customer Reviews */}
          <div>
            <div className="text-center max-w-xl mx-auto mb-8">
              <p className="text-xs uppercase tracking-[0.2em] text-[#A88332] font-semibold mb-1.5">
                Community Impressions
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-stone-900">
                Loved Across Every City
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {INITIAL_TESTIMONIALS.map((t) => (
                <div key={t.id} className="bg-white border border-stone-200 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-3.5 h-3.5 fill-[#C69F4B] text-[#C69F4B]" />
                      ))}
                    </div>
                    <p className="text-sm text-stone-700 leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-stone-100">
                    <p className="text-sm font-semibold text-stone-900">
                      {t.name} · <span className="font-normal text-stone-500">{t.city}</span>
                    </p>
                    <p className="text-xs text-[#9B0F1A] mt-0.5">{t.item}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
