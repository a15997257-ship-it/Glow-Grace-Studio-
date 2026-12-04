import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { BRAND_LOGO_URL } from '../data/seedCatalog';
import { useStore } from '../context/StoreContext';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const { signInWithGoogle } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to complete sign-in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or Register"
    >
      <div className="bg-white w-full max-w-md border border-stone-200 p-6 sm:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center text-stone-500 hover:text-stone-900 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-3 mb-6">
          <img
            src={BRAND_LOGO_URL}
            alt="Glow & Grace Studio"
            referrerPolicy="no-referrer"
            className="w-20 h-20 mx-auto object-contain"
          />
          <p className="text-xs uppercase tracking-[0.2em] text-[#A88332] font-semibold">
            Beauty for Every You
          </p>
          <h2 className="font-display text-2xl text-stone-900">
            Customer Sign In &amp; Registration
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Sign in with your Google account to save your wishlist, complete secure checkout, and
            view live order tracking and order history.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-[#FDF3F4] border border-[#9B0F1A]/30 text-xs text-[#9B0F1A]">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-3 px-4 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {loading ? 'Connecting securely...' : 'Continue with Google'}
        </button>

        <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-center gap-2 text-xs text-stone-500">
          <ShieldCheck className="w-4 h-4 text-[#A88332]" />
          <span>Protected by verified Firebase authentication</span>
        </div>
      </div>
    </div>
  );
}
