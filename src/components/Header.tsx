import React, { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { BRAND_LOGO_URL } from '../data/seedCatalog';
import { useStore } from '../context/StoreContext';

export type AppView = 'home' | 'shop' | 'track' | 'account' | 'admin';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView, categorySlug?: string) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenAuth: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function Header({
  activeView,
  onNavigate,
  onOpenCart,
  onOpenWishlist,
  onOpenAuth,
  searchQuery,
  onSearchChange,
}: HeaderProps) {
  const { user, isAdmin, cartCount, wishlist, settings } = useStore();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view: AppView, categorySlug?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, categorySlug);
  };

  return (
    <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
      {!bannerDismissed && settings.announcementText && (
        <div className="bg-[#9B0F1A] text-white px-4 h-9 flex items-center justify-between text-xs">
          <div className="w-5 shrink-0" aria-hidden="true" />
          <p className="truncate text-center font-medium tracking-wide">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="w-6 h-6 flex items-center justify-center text-white/80 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B0F1A]"
        >
          <img
            src={BRAND_LOGO_URL}
            alt="Glow & Grace Studio"
            referrerPolicy="no-referrer"
            className="h-9 w-9 object-contain rounded-full border border-[#D7B971]/40 bg-white"
          />
          <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-stone-900">
            Glow &amp; Grace Studio
          </span>
        </button>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'home'
                ? 'text-[#9B0F1A] border-[#9B0F1A]'
                : 'border-transparent hover:text-stone-900'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('shop', 'all')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'shop'
                ? 'text-[#9B0F1A] border-[#9B0F1A]'
                : 'border-transparent hover:text-stone-900'
            }`}
          >
            Shop All
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('shop', 'new-arrivals')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-stone-900 transition-colors cursor-pointer"
          >
            New Arrivals
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('track')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'track'
                ? 'text-[#9B0F1A] border-[#9B0F1A]'
                : 'border-transparent hover:text-stone-900'
            }`}
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('admin')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'admin'
                ? 'text-[#9B0F1A] border-[#9B0F1A]'
                : 'border-transparent hover:text-stone-900'
            }`}
          >
            {isAdmin ? 'Admin Studio' : 'Admin'}
          </button>
        </nav>

        {/* Zone 3: Primary Action Cluster */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search catalog"
            className="w-10 h-10 flex items-center justify-center text-stone-700 hover:text-[#9B0F1A] transition-colors cursor-pointer"
          >
            <Search className="w-4.5 h-4.5" />
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Wishlist (${wishlist.length} saved)`}
            className="relative w-10 h-10 flex items-center justify-center text-stone-700 hover:text-[#9B0F1A] transition-colors cursor-pointer"
          >
            <Heart className="w-4.5 h-4.5" />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 right-1 min-w-4 h-4 px-1 bg-[#C69F4B] text-white text-[10px] font-semibold tabular-nums flex items-center justify-center rounded-full">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => (user ? handleNavClick('account') : onOpenAuth())}
            aria-label={user ? 'My Account' : 'Sign In'}
            className="hidden sm:flex items-center gap-1.5 px-2.5 h-10 text-xs font-medium text-stone-700 hover:text-[#9B0F1A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span className="max-w-24 truncate">
              {user ? user.displayName?.split(' ')[0] || 'Account' : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2 px-4 py-2 bg-[#9B0F1A] text-white text-xs font-semibold tracking-wide hover:bg-[#820B15] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-10 h-10 flex items-center justify-center text-stone-800 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-stone-200 bg-stone-50 px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-3xl mx-auto flex items-center gap-3">
            <Search className="w-4 h-4 text-stone-400 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeView !== 'shop') {
                  onNavigate('shop', 'all');
                }
              }}
              placeholder="Search women's clothing, handbags, footwear, jewelry, watches, skincare..."
              className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-xs font-medium text-stone-500 hover:text-stone-900 whitespace-nowrap cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="text-stone-500 hover:text-stone-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('shop', 'all')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
          >
            Shop All Categories
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('shop', 'new-arrivals')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
          >
            New Arrivals
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('shop', 'best-sellers')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
          >
            Best Sellers
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('track')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              if (user) {
                onNavigate('account');
              } else {
                onOpenAuth();
              }
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer"
          >
            {user ? 'My Account & Orders' : 'Customer Sign In'}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('admin')}
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#9B0F1A] hover:bg-stone-50 cursor-pointer"
          >
            {isAdmin ? 'Admin Studio Dashboard' : 'Admin Panel'}
          </button>
        </div>
      )}
    </div>
  );
}
