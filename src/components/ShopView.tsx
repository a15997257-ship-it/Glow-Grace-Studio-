import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface ShopViewProps {
  selectedCategorySlug: string;
  onSelectCategorySlug: (slug: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

type SortMode = 'featured' | 'price-asc' | 'price-desc';

export function ShopView({
  selectedCategorySlug,
  onSelectCategorySlug,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onBuyNow,
}: ShopViewProps) {
  const { categories, products } = useStore();
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [onlyInStock, setOnlyInStock] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (onlyInStock && (!p.inStock || p.stock <= 0)) return false;

      if (q) {
        const hay = `${p.name} ${p.categoryName} ${p.description} ${p.colors.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedCategorySlug === 'all') return true;
      if (selectedCategorySlug === 'new-arrivals') {
        return p.isNewArrival || p.categoryId === 'cat-new-arrivals';
      }
      if (selectedCategorySlug === 'best-sellers') {
        return p.isBestSeller || p.categoryId === 'cat-best-sellers';
      }
      if (selectedCategorySlug === 'special-offers') {
        return p.isSpecialOffer || (p.salePrice > 0 && p.salePrice < p.price);
      }
      if (selectedCategorySlug === 'trending') {
        return p.isTrending;
      }

      const catObj = categories.find((c) => c.slug === selectedCategorySlug);
      if (catObj) {
        return p.categoryId === catObj.id || p.categoryName.toLowerCase() === catObj.name.toLowerCase();
      }
      return true;
    });

    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => {
        const pa = a.salePrice > 0 ? a.salePrice : a.price;
        const pb = b.salePrice > 0 ? b.salePrice : b.price;
        return pa - pb;
      });
    }
    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => {
        const pa = a.salePrice > 0 ? a.salePrice : a.price;
        const pb = b.salePrice > 0 ? b.salePrice : b.price;
        return pb - pa;
      });
    }
    return list;
  }, [products, categories, selectedCategorySlug, searchQuery, sortMode, onlyInStock]);

  const activeCategoryTitle = useMemo(() => {
    if (selectedCategorySlug === 'all') return 'All Collections';
    if (selectedCategorySlug === 'special-offers') return 'Special Offers';
    if (selectedCategorySlug === 'trending') return 'Trending Now';
    const found = categories.find((c) => c.slug === selectedCategorySlug);
    return found ? found.name : 'All Collections';
  }, [categories, selectedCategorySlug]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-stone-200 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9B0F1A] font-semibold mb-1.5">
            Glow &amp; Grace Catalog
          </p>
          <h1 className="font-display text-3xl text-stone-900">{activeCategoryTitle}</h1>
          <p className="text-sm text-stone-500 mt-1 tabular-nums">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-8 py-2 border border-stone-300 text-sm focus:outline-none focus:border-[#9B0F1A]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 border border-stone-300 px-3 py-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="accent-[#9B0F1A]"
            />
            <span>In Stock Only</span>
          </label>

          <div className="inline-flex items-center gap-2 border border-stone-300 px-3 py-2 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Sort products"
              className="bg-transparent font-medium text-stone-800 focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Segmented Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onSelectCategorySlug('all')}
          className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
            selectedCategorySlug === 'all'
              ? 'bg-[#9B0F1A] text-white border-[#9B0F1A]'
              : 'bg-white text-stone-700 border-stone-300 hover:border-stone-900'
          }`}
        >
          All Collections
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategorySlug(cat.slug)}
            className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategorySlug === cat.slug
                ? 'bg-[#9B0F1A] text-white border-[#9B0F1A]'
                : 'bg-white text-stone-700 border-stone-300 hover:border-stone-900'
            }`}
          >
            {cat.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onSelectCategorySlug('special-offers')}
          className={`px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
            selectedCategorySlug === 'special-offers'
              ? 'bg-[#A88332] text-white border-[#A88332]'
              : 'bg-white text-[#A88332] border-[#D7B971] hover:bg-[#F8F1DF]'
          }`}
        >
          Special Offers
        </button>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="border border-stone-200 bg-stone-50 p-12 text-center space-y-3">
          <p className="font-display text-xl text-stone-900">No matching pieces found</p>
          <p className="text-sm text-stone-600">
            Try clearing your search or selecting another category from the filters above.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onSelectCategorySlug('all');
              setOnlyInStock(false);
            }}
            className="px-5 py-2.5 bg-[#9B0F1A] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onBuyNow={onBuyNow}
            />
          ))}
        </div>
      )}
    </div>
  );
}
