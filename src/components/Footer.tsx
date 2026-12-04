import React from 'react';
import { MessageCircle } from 'lucide-react';
import { BRAND_LOGO_URL } from '../data/seedCatalog';
import { formatWhatsAppHref } from '../lib/imageUtils';
import { useStore } from '../context/StoreContext';
import type { AppView } from './Header';

interface FooterProps {
  onNavigate: (view: AppView, categorySlug?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { settings } = useStore();

  const whatsappHref = formatWhatsAppHref(
    settings.whatsappNumber,
    'Hello Glow & Grace Studio, I need assistance with my shopping order.'
  );

  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_LOGO_URL}
              alt="Glow & Grace Studio"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full bg-white p-1 object-contain"
            />
            <div>
              <p className="font-display text-xl text-white">Glow &amp; Grace Studio</p>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D7B971]">
                Beauty for Every You
              </p>
            </div>
          </div>
          <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
            Thoughtfully curated women&apos;s clothing, structured handbags, footwear, fine jewelry,
            watches, skincare, personal care, and home lifestyle essentials.
          </p>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp · {settings.whatsappNumber}</span>
          </a>
        </div>

        <div className="md:col-span-3 space-y-3">
          <p className="text-xs uppercase tracking-widest text-white font-semibold">Collections</p>
          <ul className="space-y-2 text-sm text-stone-400">
            {[
              { label: "Women's Clothing", slug: 'womens-clothing' },
              { label: 'Handbags & Purses', slug: 'handbags-purses' },
              { label: 'Shoes & Footwear', slug: 'shoes-footwear' },
              { label: 'Jewelry & Watches', slug: 'jewelry-accessories' },
              { label: 'Skincare & Personal Care', slug: 'skincare-products' },
            ].map((item) => (
              <li key={item.slug}>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', item.slug)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <p className="text-xs uppercase tracking-widest text-white font-semibold">Customer Care</p>
          <ul className="space-y-2 text-sm text-stone-400">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('track')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Track Order
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Order History
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('shop', 'special-offers')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Special Offers
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Admin Studio
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <p className="text-xs uppercase tracking-widest text-white font-semibold">
            Payment &amp; Delivery
          </p>
          <p className="text-sm text-stone-400 leading-relaxed">
            Cash on Delivery (COD), Bank Transfer, Easypaisa / JazzCash, and Card on Delivery.
          </p>
          <p className="text-xs text-stone-400">
            Standard Delivery (3–5 Days) &amp; Express Priority (1–2 Days) nationwide.
          </p>
        </div>
      </div>

      <div className="border-t border-stone-800/80 py-5 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
        <p>© {new Date().getFullYear()} Glow &amp; Grace Studio. All rights reserved.</p>
        <p>Beauty for Every You</p>
      </div>
    </footer>
  );
}
