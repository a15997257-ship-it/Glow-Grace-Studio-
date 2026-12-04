/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { AccountView } from './components/AccountView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { type AppView, Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ShopView } from './components/ShopView';
import { TrackOrderView } from './components/TrackOrderView';
import { WishlistDrawer } from './components/WishlistDrawer';
import { StoreProvider, useStore } from './context/StoreContext';
import { formatWhatsAppHref } from './lib/imageUtils';
import type { Product } from './types/store';

function StorefrontShell() {
  const { toastMessage, settings, addToCart } = useStore();

  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [trackingOrderNumber, setTrackingOrderNumber] = useState('');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const handleNavigate = (view: AppView, categorySlug?: string) => {
    setActiveView(view);
    if (categorySlug) {
      setSelectedCategorySlug(categorySlug);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreCategory = (categorySlug: string) => {
    setSelectedCategorySlug(categorySlug);
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTrackOrder = (orderNumber?: string) => {
    if (orderNumber) {
      setTrackingOrderNumber(orderNumber);
    }
    setActiveView('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickBuyNow = (product: Product) => {
    addToCart(
      product,
      product.sizes[0] || 'Standard',
      product.colors[0] || 'Signature',
      1
    );
    setCheckoutOpen(true);
  };

  const whatsappHref = formatWhatsAppHref(
    settings.whatsappNumber,
    'Hello Glow & Grace Studio, I have a question about a product or order.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-stone-900">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onSelectProduct={setSelectedProduct}
            onBuyNow={handleQuickBuyNow}
            onExploreCategory={handleExploreCategory}
            onTrackOrder={() => handleTrackOrder()}
          />
        )}

        {activeView === 'shop' && (
          <ShopView
            selectedCategorySlug={selectedCategorySlug}
            onSelectCategorySlug={setSelectedCategorySlug}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={setSelectedProduct}
            onBuyNow={handleQuickBuyNow}
          />
        )}

        {activeView === 'track' && (
          <TrackOrderView initialOrderNumber={trackingOrderNumber} />
        )}

        {activeView === 'account' && (
          <AccountView
            onOpenAuth={() => setAuthOpen(true)}
            onTrackOrder={(num) => handleTrackOrder(num)}
            onOpenAdmin={() => handleNavigate('admin')}
          />
        )}

        {activeView === 'admin' && <AdminDashboardView />}
      </main>

      <Footer onNavigate={handleNavigate} />

      {/* Product Detail Page Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onBuyNow={() => setCheckoutOpen(true)}
        onRequireAuth={() => setAuthOpen(true)}
      />

      {/* Slide-over Cart & Wishlist Drawers */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => setCheckoutOpen(true)}
      />

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        onSelectProduct={setSelectedProduct}
      />

      {/* Auth & Checkout Modals */}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onTrackOrder={(num) => handleTrackOrder(num)}
      />

      {/* Compact WhatsApp Quick Contact Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Glow & Grace Studio on WhatsApp"
        className="fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
      >
        <MessageCircle className="w-5 h-5" />
      </a>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-stone-900 text-white text-xs font-medium shadow-lg border border-stone-700 max-w-sm text-center"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
