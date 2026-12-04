import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_STORE_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
} from '../data/seedCatalog';
import { slugify } from '../lib/imageUtils';
import type {
  CartItem,
  Category,
  DeliveryMethod,
  Offer,
  Order,
  OrderStatus,
  OrderTracking,
  PaymentMethod,
  Product,
  Review,
  StoreSettings,
  UserProfile,
} from '../types/store';

const PRIMARY_ADMIN_EMAIL = 'a15997257@gmail.com';
const CART_STORAGE_KEY = 'gg_studio_cart_v1';
const WISHLIST_STORAGE_KEY = 'gg_studio_wishlist_v1';

interface CheckoutPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingCity: string;
  shippingAddress: string;
  postalCode: string;
  deliveryNotes: string;
  paymentMethod: PaymentMethod;
  deliveryMethod: DeliveryMethod;
  promoCode: string;
}

interface ProductInput {
  id?: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  salePrice: number;
  stock: number;
  inStock: boolean;
  imageUrl: string;
  sizes: string[];
  colors: string[];
  isNewArrival: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isSpecialOffer: boolean;
}

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  categories: Category[];
  products: Product[];
  offers: Offer[];
  orders: Order[];
  settings: StoreSettings;
  hasLiveCatalog: boolean;
  catalogLoading: boolean;
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  cartSubtotal: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  signInWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  addToCart: (product: Product, selectedSize: string, selectedColor: string, quantity?: number) => void;
  updateCartQuantity: (cartKey: string, quantity: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  placeOrder: (payload: CheckoutPayload) => Promise<Order>;
  cancelPendingOrder: (orderId: string, orderNumber: string) => Promise<void>;
  trackOrderByNumber: (orderNumber: string) => Promise<OrderTracking | null>;
  fetchProductReviews: (productId: string) => Promise<Review[]>;
  submitProductReview: (productId: string, rating: number, comment: string) => Promise<void>;
  // Admin functions
  syncStarterCatalog: () => Promise<void>;
  saveProduct: (input: ProductInput) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  quickUpdateStock: (product: Product, nextStock: number, nextInStock: boolean) => Promise<void>;
  saveCategory: (input: {
    id?: string;
    name: string;
    description: string;
    imageUrl: string;
    displayOrder: number;
    isFeatured: boolean;
  }) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  saveOffer: (input: {
    id?: string;
    title: string;
    code: string;
    discountPercent: number;
    minOrderAmount: number;
    description: string;
    active: boolean;
  }) => Promise<void>;
  deleteOffer: (offerId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, orderNumber: string, status: OrderStatus) => Promise<void>;
  saveStoreSettings: (nextSettings: StoreSettings) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [liveCategories, setLiveCategories] = useState<Category[]>([]);
  const [liveProducts, setLiveProducts] = useState<Product[]>([]);
  const [liveOffers, setLiveOffers] = useState<Offer[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const seededRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [guestWishlist, setGuestWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(guestWishlist));
    } catch {
      // Ignore quota errors
    }
  }, [guestWishlist]);

  const isPrimaryAdmin = Boolean(
    user && user.email === PRIMARY_ADMIN_EMAIL && user.emailVerified
  );
  const isAdmin = isPrimaryAdmin || isAdminDoc;

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdminDoc(false);
        setUserProfile(null);
        setOrders([]);
        return;
      }

      // Check admins/{uid}
      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdminDoc(adminSnap.exists());
      } catch {
        setIsAdminDoc(false);
      }

      // Ensure user profile doc exists
      if (nextUser.emailVerified) {
        const userRef = doc(db, 'users', nextUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const profilePayload = {
              uid: nextUser.uid,
              displayName: (nextUser.displayName || 'Valued Guest').slice(0, 80),
              email: (nextUser.email || '').slice(0, 120),
              phone: '',
              city: '',
              address: '',
              postalCode: '',
              wishlist: guestWishlist.slice(0, 50),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, profilePayload);
          }
        } catch (err) {
          console.error('Profile sync skipped:', err);
        }
      }
    });

    return () => unsub();
  }, [guestWishlist]);

  // Real-time public catalog listeners
  useEffect(() => {
    const catQuery = query(collection(db, 'categories'), orderBy('displayOrder', 'asc'));
    const unsubCats = onSnapshot(
      catQuery,
      (snap) => {
        setLiveCategories(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'categories')
    );

    const prodQuery = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubProds = onSnapshot(
      prodQuery,
      (snap) => {
        setLiveProducts(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }))
        );
        setCatalogLoading(false);
      },
      (err) => {
        setCatalogLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'products');
      }
    );

    const unsubOffers = onSnapshot(
      collection(db, 'offers'),
      (snap) => {
        setLiveOffers(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Offer, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'offers')
    );

    const unsubSettings = onSnapshot(
      doc(db, 'storeSettings', 'public'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as StoreSettings;
          setSettings({
            ...data,
            whatsappNumber:
              data.whatsappNumber === '+923001234567'
                ? '+923192844413'
                : data.whatsappNumber,
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'storeSettings/public')
    );

    return () => {
      unsubCats();
      unsubProds();
      unsubOffers();
      unsubSettings();
    };
  }, []);

  // User profile real-time listener
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    const path = `users/${user.uid}`;
    const unsub = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, path)
    );
    return () => unsub();
  }, [authReady, user]);

  // Orders real-time listener (customer sees own orders; primary admin sees all orders)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setOrders([]);
      return;
    }

    const q = isPrimaryAdmin
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      : query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    return () => unsub();
  }, [authReady, user, isPrimaryAdmin]);

  const syncStarterCatalog = useCallback(async () => {
    if (!isAdmin) return;

    // 1. Commit categories first so products exist() check passes
    const catBatch = writeBatch(db);
    for (const cat of INITIAL_CATEGORIES) {
      const catRef = doc(db, 'categories', cat.id);
      catBatch.set(catRef, {
        name: cat.name,
        slug: cat.slug,
        description: cat.description || '',
        imageUrl: cat.imageUrl || '',
        displayOrder: cat.displayOrder,
        isFeatured: cat.isFeatured,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await catBatch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'categories');
    }

    // 2. Commit products, offers, and default settings
    const prodBatch = writeBatch(db);
    for (const prod of INITIAL_PRODUCTS) {
      const prodRef = doc(db, 'products', prod.id);
      prodBatch.set(prodRef, {
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        categoryId: prod.categoryId,
        categoryName: prod.categoryName,
        price: prod.price,
        salePrice: prod.salePrice,
        stock: prod.stock,
        inStock: prod.inStock,
        imageUrl: prod.imageUrl,
        sizes: prod.sizes,
        colors: prod.colors,
        isNewArrival: prod.isNewArrival,
        isTrending: prod.isTrending,
        isBestSeller: prod.isBestSeller,
        isSpecialOffer: prod.isSpecialOffer,
        ratingAvg: prod.ratingAvg ?? 4.9,
        reviewCount: prod.reviewCount ?? 12,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const offer of INITIAL_OFFERS) {
      const offerRef = doc(db, 'offers', offer.id);
      prodBatch.set(offerRef, {
        title: offer.title,
        code: offer.code,
        discountPercent: offer.discountPercent,
        minOrderAmount: offer.minOrderAmount,
        description: offer.description || '',
        active: offer.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    prodBatch.set(doc(db, 'storeSettings', 'public'), {
      whatsappNumber: DEFAULT_STORE_SETTINGS.whatsappNumber,
      announcementText: DEFAULT_STORE_SETTINGS.announcementText,
      freeShippingThreshold: DEFAULT_STORE_SETTINGS.freeShippingThreshold,
      standardShippingFee: DEFAULT_STORE_SETTINGS.standardShippingFee,
      expressShippingFee: DEFAULT_STORE_SETTINGS.expressShippingFee,
      updatedAt: serverTimestamp(),
    });

    try {
      await prodBatch.commit();
      showToast('Starter catalog synced to your database.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  }, [isAdmin, showToast]);

  // Automatically populate Firestore on first Admin login when empty
  useEffect(() => {
    if (!catalogLoading && isAdmin && liveProducts.length === 0 && !seededRef.current) {
      seededRef.current = true;
      void syncStarterCatalog();
    }
  }, [catalogLoading, isAdmin, liveProducts.length, syncStarterCatalog]);

  const categories = liveCategories.length > 0 ? liveCategories : INITIAL_CATEGORIES;
  const products = liveProducts.length > 0 ? liveProducts : INITIAL_PRODUCTS;
  const offers = liveOffers.length > 0 ? liveOffers : INITIAL_OFFERS;
  const hasLiveCatalog = liveProducts.length > 0;
  const wishlist = userProfile ? userProfile.wishlist : guestWishlist;

  const signInWithGoogle = useCallback(async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      showToast(`Welcome, ${result.user.displayName || 'Guest'}`);
      return result.user;
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/unauthorized-domain') {
        throw new Error(
          `Domain "${window.location.hostname}" is not authorized in Firebase Console yet. Add it under Authentication → Settings → Authorized domains.`
        );
      }
      if (code === 'auth/popup-blocked') {
        throw new Error('Sign-in popup was blocked by your browser. Please allow popups and try again.');
      }
      throw err;
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    showToast('Signed out');
  }, [showToast]);

  const addToCart = useCallback(
    (product: Product, selectedSize: string, selectedColor: string, quantity = 1) => {
      if (!product.inStock || product.stock <= 0) {
        showToast('This item is currently out of stock.');
        return;
      }
      const unitPrice =
        product.salePrice > 0 && product.salePrice < product.price
          ? product.salePrice
          : product.price;
      const cartKey = `${product.id}__${selectedSize}__${selectedColor}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.cartKey === cartKey);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity);
          return prev.map((i) => (i.cartKey === cartKey ? { ...i, quantity: nextQty } : i));
        }
        return [
          ...prev,
          {
            cartKey,
            productId: product.id,
            name: product.name,
            categoryName: product.categoryName,
            imageUrl: product.imageUrl,
            unitPrice,
            originalPrice: product.price,
            quantity: Math.min(product.stock, quantity),
            selectedSize,
            selectedColor,
            maxStock: product.stock,
          },
        ];
      });
      showToast(`Added "${product.name}" to your bag.`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((cartKey: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.cartKey !== cartKey);
      }
      return prev.map((item) =>
        item.cartKey === cartKey
          ? { ...item, quantity: Math.min(item.maxStock || 99, quantity) }
          : item
      );
    });
  }, []);

  const removeFromCart = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlist.includes(productId);
      const next = exists
        ? wishlist.filter((id) => id !== productId)
        : [productId, ...wishlist].slice(0, 50);

      if (user && user.emailVerified) {
        const userRef = doc(db, 'users', user.uid);
        try {
          await updateDoc(userRef, {
            wishlist: next,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
        }
      } else {
        setGuestWishlist(next);
      }

      showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.');
    },
    [wishlist, user, showToast]
  );

  const updateUserProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!user || !user.emailVerified) return;
      const userRef = doc(db, 'users', user.uid);
      try {
        await updateDoc(userRef, {
          displayName: (updates.displayName ?? userProfile?.displayName ?? user.displayName ?? 'Customer').slice(0, 80),
          email: (user.email || userProfile?.email || '').slice(0, 120),
          phone: (updates.phone ?? userProfile?.phone ?? '').slice(0, 30),
          city: (updates.city ?? userProfile?.city ?? '').slice(0, 60),
          address: (updates.address ?? userProfile?.address ?? '').slice(0, 240),
          postalCode: (updates.postalCode ?? userProfile?.postalCode ?? '').slice(0, 20),
          wishlist: updates.wishlist ?? userProfile?.wishlist ?? [],
          updatedAt: serverTimestamp(),
        });
        showToast('Account profile updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, userProfile, showToast]
  );

  const placeOrder = useCallback(
    async (payload: CheckoutPayload): Promise<Order> => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in with Google to place your order.');
      }
      if (cart.length === 0) {
        throw new Error('Your shopping bag is empty.');
      }

      const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
      const cleanCode = payload.promoCode.trim().toUpperCase();
      const matchedOffer = offers.find(
        (o) => o.active && o.code === cleanCode && subtotal >= o.minOrderAmount
      );
      const discountAmount = matchedOffer
        ? Math.round((subtotal * matchedOffer.discountPercent) / 100)
        : 0;
      const discountedSubtotal = Math.max(0, subtotal - discountAmount);

      const shippingFee =
        payload.deliveryMethod === 'express'
          ? settings.expressShippingFee
          : discountedSubtotal >= settings.freeShippingThreshold
            ? 0
            : settings.standardShippingFee;

      const totalAmount = discountedSubtotal + shippingFee;
      const orderNumber = `GG-${Math.floor(100000 + Math.random() * 900000)}`;
      const orderRef = doc(collection(db, 'orders'));
      const trackingRef = doc(db, 'orderTracking', orderNumber);

      const orderItems = cart.map((item) => ({
        productId: item.productId,
        name: item.name.slice(0, 120),
        imageUrl: item.imageUrl.slice(0, 250000),
        price: item.unitPrice,
        quantity: item.quantity,
        selectedSize: item.selectedSize.slice(0, 30),
        selectedColor: item.selectedColor.slice(0, 40),
      }));

      const itemCount = orderItems.reduce((sum, i) => sum + i.quantity, 0);
      const estimatedDelivery =
        payload.deliveryMethod === 'express' ? '1–2 Business Days' : '3–5 Business Days';

      const batch = writeBatch(db);
      batch.set(orderRef, {
        orderNumber,
        userId: user.uid,
        customerName: payload.customerName.trim().slice(0, 80),
        customerEmail: (payload.customerEmail || user.email || '').trim().slice(0, 120),
        customerPhone: payload.customerPhone.trim().slice(0, 30),
        shippingCity: payload.shippingCity.trim().slice(0, 60),
        shippingAddress: payload.shippingAddress.trim().slice(0, 240),
        postalCode: payload.postalCode.trim().slice(0, 20),
        deliveryNotes: payload.deliveryNotes.trim().slice(0, 300),
        paymentMethod: payload.paymentMethod,
        deliveryMethod: payload.deliveryMethod,
        promoCode: matchedOffer ? matchedOffer.code : '',
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        status: 'Pending',
        items: orderItems,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(trackingRef, {
        orderNumber,
        orderId: orderRef.id,
        userId: user.uid,
        status: 'Pending',
        deliveryMethod: payload.deliveryMethod,
        itemCount,
        totalAmount,
        estimatedDelivery,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `orders/${orderRef.id}`);
      }

      // Persist shipping details to user profile silently
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: payload.customerName.trim().slice(0, 80),
          phone: payload.customerPhone.trim().slice(0, 30),
          city: payload.shippingCity.trim().slice(0, 60),
          address: payload.shippingAddress.trim().slice(0, 240),
          postalCode: payload.postalCode.trim().slice(0, 20),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking
      }

      clearCart();
      showToast(`Order ${orderNumber} placed successfully.`);

      return {
        id: orderRef.id,
        orderNumber,
        userId: user.uid,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail || user.email || '',
        customerPhone: payload.customerPhone,
        shippingCity: payload.shippingCity,
        shippingAddress: payload.shippingAddress,
        postalCode: payload.postalCode,
        deliveryNotes: payload.deliveryNotes,
        paymentMethod: payload.paymentMethod,
        deliveryMethod: payload.deliveryMethod,
        promoCode: matchedOffer ? matchedOffer.code : '',
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        status: 'Pending',
        items: orderItems,
      };
    },
    [user, cart, offers, settings, clearCart, showToast]
  );

  const cancelPendingOrder = useCallback(
    async (orderId: string, orderNumber: string) => {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', orderId), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'orderTracking', orderNumber), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
        showToast(`Order ${orderNumber} cancelled.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [showToast]
  );

  const trackOrderByNumber = useCallback(async (orderNumber: string): Promise<OrderTracking | null> => {
    const clean = orderNumber.trim().toUpperCase();
    if (!clean || !/^[A-Z0-9-]+$/.test(clean)) return null;
    try {
      const snap = await getDoc(doc(db, 'orderTracking', clean));
      if (!snap.exists()) return null;
      return snap.data() as OrderTracking;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `orderTracking/${clean}`);
    }
  }, []);

  const fetchProductReviews = useCallback(async (productId: string): Promise<Review[]> => {
    try {
      const q = query(
        collection(db, 'products', productId, 'reviews'),
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Review, 'id'>) }));
    } catch (err) {
      // If product only exists in offline seed before admin sync, return empty cleanly
      console.warn('Could not load product reviews:', err);
      return [];
    }
  }, []);

  const submitProductReview = useCallback(
    async (productId: string, rating: number, comment: string) => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in to post a review.');
      }
      const reviewRef = doc(collection(db, 'products', productId, 'reviews'));
      try {
        await setDoc(reviewRef, {
          userId: user.uid,
          authorName: (user.displayName || 'Verified Shopper').slice(0, 60),
          rating: Math.max(1, Math.min(5, Math.round(rating))),
          comment: comment.trim().slice(0, 800),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('Thank you for your review.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `products/${productId}/reviews/${reviewRef.id}`);
      }
    },
    [user, showToast]
  );

  // Admin Mutations
  const saveProduct = useCallback(
    async (input: ProductInput) => {
      if (!isAdmin) throw new Error('Admin access required.');

      // Ensure live categories exist before creating product
      if (liveCategories.length === 0) {
        await syncStarterCatalog();
      }

      const cleanPrice = Math.max(1, Number(input.price));
      const cleanSale =
        input.salePrice > 0 && input.salePrice < cleanPrice ? Number(input.salePrice) : 0;
      const cleanStock = Math.max(0, Math.round(Number(input.stock)));
      const cleanSizes = input.sizes
        .map((s) => s.trim().slice(0, 30))
        .filter(Boolean)
        .slice(0, 12);
      const cleanColors = input.colors
        .map((c) => c.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 12);

      const basePayload = {
        name: input.name.trim().slice(0, 120),
        slug: slugify(input.name).slice(0, 140),
        description: input.description.trim().slice(0, 2000),
        categoryId: input.categoryId,
        categoryName: input.categoryName.trim().slice(0, 60),
        price: cleanPrice,
        salePrice: cleanSale,
        stock: cleanStock,
        inStock: cleanStock > 0 ? Boolean(input.inStock) : false,
        imageUrl: input.imageUrl.slice(0, 250000),
        sizes: cleanSizes,
        colors: cleanColors,
        isNewArrival: Boolean(input.isNewArrival),
        isTrending: Boolean(input.isTrending),
        isBestSeller: Boolean(input.isBestSeller),
        isSpecialOffer: Boolean(input.isSpecialOffer || cleanSale > 0),
        updatedAt: serverTimestamp(),
      };

      if (input.id && liveProducts.some((p) => p.id === input.id)) {
        try {
          await updateDoc(doc(db, 'products', input.id), basePayload);
          showToast(`Updated "${basePayload.name}".`);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `products/${input.id}`);
        }
      } else {
        const prodRef = input.id
          ? doc(db, 'products', input.id)
          : doc(collection(db, 'products'));
        try {
          await setDoc(prodRef, {
            ...basePayload,
            ratingAvg: 5,
            reviewCount: 0,
            createdAt: serverTimestamp(),
          });
          showToast(`Added "${basePayload.name}" to catalog.`);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `products/${prodRef.id}`);
        }
      }
    },
    [isAdmin, liveCategories.length, liveProducts, syncStarterCatalog, showToast]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'products', productId));
        showToast('Product removed from catalog.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
      }
    },
    [isAdmin, showToast]
  );

  const quickUpdateStock = useCallback(
    async (product: Product, nextStock: number, nextInStock: boolean) => {
      if (!isAdmin) return;
      const safeStock = Math.max(0, Math.round(nextStock));
      try {
        await updateDoc(doc(db, 'products', product.id), {
          stock: safeStock,
          inStock: safeStock > 0 ? nextInStock : false,
          updatedAt: serverTimestamp(),
        });
        showToast(`Stock updated for "${product.name}".`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
      }
    },
    [isAdmin, showToast]
  );

  const saveCategory = useCallback(
    async (input: {
      id?: string;
      name: string;
      description: string;
      imageUrl: string;
      displayOrder: number;
      isFeatured: boolean;
    }) => {
      if (!isAdmin) return;
      const payload = {
        name: input.name.trim().slice(0, 60),
        slug: slugify(input.name).slice(0, 60),
        description: input.description.trim().slice(0, 240),
        imageUrl: input.imageUrl.slice(0, 250000),
        displayOrder: Math.max(0, Math.min(999, Math.round(input.displayOrder))),
        isFeatured: Boolean(input.isFeatured),
        updatedAt: serverTimestamp(),
      };

      if (input.id && liveCategories.some((c) => c.id === input.id)) {
        try {
          await updateDoc(doc(db, 'categories', input.id), payload);
          showToast(`Updated category "${payload.name}".`);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `categories/${input.id}`);
        }
      } else {
        const catRef = doc(collection(db, 'categories'));
        try {
          await setDoc(catRef, {
            ...payload,
            createdAt: serverTimestamp(),
          });
          showToast(`Created category "${payload.name}".`);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `categories/${catRef.id}`);
        }
      }
    },
    [isAdmin, liveCategories, showToast]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'categories', categoryId));
        showToast('Category deleted.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `categories/${categoryId}`);
      }
    },
    [isAdmin, showToast]
  );

  const saveOffer = useCallback(
    async (input: {
      id?: string;
      title: string;
      code: string;
      discountPercent: number;
      minOrderAmount: number;
      description: string;
      active: boolean;
    }) => {
      if (!isAdmin) return;
      const cleanCode = input.code
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 30);

      const payload = {
        title: input.title.trim().slice(0, 100),
        code: cleanCode || 'OFFER10',
        discountPercent: Math.max(1, Math.min(90, Math.round(input.discountPercent))),
        minOrderAmount: Math.max(0, Math.round(input.minOrderAmount)),
        description: input.description.trim().slice(0, 300),
        active: Boolean(input.active),
        updatedAt: serverTimestamp(),
      };

      if (input.id && liveOffers.some((o) => o.id === input.id)) {
        try {
          await updateDoc(doc(db, 'offers', input.id), payload);
          showToast(`Updated offer ${payload.code}.`);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `offers/${input.id}`);
        }
      } else {
        const offerRef = doc(collection(db, 'offers'));
        try {
          await setDoc(offerRef, {
            ...payload,
            createdAt: serverTimestamp(),
          });
          showToast(`Created promo code ${payload.code}.`);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `offers/${offerRef.id}`);
        }
      }
    },
    [isAdmin, liveOffers, showToast]
  );

  const deleteOffer = useCallback(
    async (offerId: string) => {
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'offers', offerId));
        showToast('Offer deleted.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `offers/${offerId}`);
      }
    },
    [isAdmin, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, orderNumber: string, status: OrderStatus) => {
      if (!isAdmin) return;
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'orderTracking', orderNumber), {
        status,
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
        showToast(`Order ${orderNumber} marked ${status}.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [isAdmin, showToast]
  );

  const saveStoreSettings = useCallback(
    async (nextSettings: StoreSettings) => {
      if (!isAdmin) return;
      try {
        await setDoc(doc(db, 'storeSettings', 'public'), {
          whatsappNumber: nextSettings.whatsappNumber.trim().slice(0, 24),
          announcementText: nextSettings.announcementText.trim().slice(0, 160),
          freeShippingThreshold: Math.max(0, Number(nextSettings.freeShippingThreshold)),
          standardShippingFee: Math.max(0, Number(nextSettings.standardShippingFee)),
          expressShippingFee: Math.max(0, Number(nextSettings.expressShippingFee)),
          updatedAt: serverTimestamp(),
        });
        showToast('Store settings saved.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'storeSettings/public');
      }
    },
    [isAdmin, showToast]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    user,
    authReady,
    isAdmin,
    userProfile,
    categories,
    products,
    offers,
    orders,
    settings,
    hasLiveCatalog,
    catalogLoading,
    cart,
    wishlist,
    cartCount,
    cartSubtotal,
    toastMessage,
    showToast,
    signInWithGoogle,
    logout,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    updateUserProfile,
    placeOrder,
    cancelPendingOrder,
    trackOrderByNumber,
    fetchProductReviews,
    submitProductReview,
    syncStarterCatalog,
    saveProduct,
    deleteProduct,
    quickUpdateStock,
    saveCategory,
    deleteCategory,
    saveOffer,
    deleteOffer,
    updateOrderStatus,
    saveStoreSettings,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
