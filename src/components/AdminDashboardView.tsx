import React, { useMemo, useState } from 'react';
import {
  Check,
  FolderPlus,
  Minus,
  Package,
  Pencil,
  Percent,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { STUDIO_IMAGE_PRESETS } from '../data/seedCatalog';
import { compressImageFileToDataUrl, formatCurrency, formatFirestoreDate, formatWhatsAppHref } from '../lib/imageUtils';
import { useStore } from '../context/StoreContext';
import type { Category, Offer, OrderStatus, Product, StoreSettings } from '../types/store';

type AdminTab = 'products' | 'categories' | 'offers' | 'orders' | 'settings';

export function AdminDashboardView() {
  const {
    user,
    isAdmin,
    categories,
    products,
    offers,
    orders,
    settings,
    hasLiveCatalog,
    signInWithGoogle,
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
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('products');
  const [productSearch, setProductSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Product Form State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | undefined>(undefined);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCatId, setProdCatId] = useState('');
  const [prodPrice, setProdPrice] = useState('4500');
  const [prodSalePrice, setProdSalePrice] = useState('0');
  const [prodStock, setProdStock] = useState('15');
  const [prodInStock, setProdInStock] = useState(true);
  const [prodImageUrl, setProdImageUrl] = useState(STUDIO_IMAGE_PRESETS.dress);
  const [prodSizesText, setProdSizesText] = useState('S, M, L, XL');
  const [prodColorsText, setProdColorsText] = useState('Studio Crimson, Ivory Pearl');
  const [prodNewArrival, setProdNewArrival] = useState(true);
  const [prodTrending, setProdTrending] = useState(false);
  const [prodBestSeller, setProdBestSeller] = useState(false);
  const [prodSpecialOffer, setProdSpecialOffer] = useState(false);
  const [prodUploading, setProdUploading] = useState(false);
  const [prodSaving, setProdSaving] = useState(false);
  const [prodError, setProdError] = useState('');

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImageUrl, setCatImageUrl] = useState(STUDIO_IMAGE_PRESETS.handbag);
  const [catOrder, setCatOrder] = useState('11');
  const [editingCatId, setEditingCatId] = useState<string | undefined>(undefined);
  const [catSaving, setCatSaving] = useState(false);

  // Offer Form State
  const [offerTitle, setOfferTitle] = useState('');
  const [offerCode, setOfferCode] = useState('');
  const [offerPercent, setOfferPercent] = useState('15');
  const [offerMinOrder, setOfferMinOrder] = useState('3000');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerActive, setOfferActive] = useState(true);
  const [editingOfferId, setEditingOfferId] = useState<string | undefined>(undefined);
  const [offerSaving, setOfferSaving] = useState(false);

  // Store Settings Form State
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState('');

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="border border-stone-200 bg-white p-8 text-center space-y-4 shadow-xs">
          <ShieldCheck className="w-11 h-11 text-[#9B0F1A] mx-auto" />
          <p className="text-xs uppercase tracking-[0.2em] text-[#A88332] font-semibold">
            Store Owner Access
          </p>
          <h1 className="font-display text-2xl text-stone-900">Admin Studio Login</h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            {user
              ? `Signed in as ${user.email}. Only the authorized store owner account can add products, update prices, and manage customer orders.`
              : 'Sign in with your authorized store administrator Google account to manage products, upload images, adjust stock, and process orders from any phone or desktop.'}
          </p>
          {adminLoginError && (
            <div className="p-3 bg-[#FDF3F4] border border-[#9B0F1A]/30 text-xs text-[#9B0F1A] text-left">
              {adminLoginError}
            </div>
          )}
          <button
            type="button"
            onClick={async () => {
              setAdminLoginError('');
              try {
                await signInWithGoogle();
              } catch (err) {
                setAdminLoginError(
                  err instanceof Error ? err.message : 'Unable to sign in. Please try again.'
                );
              }
            }}
            className="w-full py-3 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] cursor-pointer"
          >
            {user ? 'Switch to Admin Google Account' : 'Sign In as Store Admin'}
          </button>
        </div>
      </div>
    );
  }

  const openAddProduct = () => {
    setEditingProductId(undefined);
    setProdName('');
    setProdDesc('');
    setProdCatId(categories[0]?.id || 'cat-womens-clothing');
    setProdPrice('4500');
    setProdSalePrice('0');
    setProdStock('15');
    setProdInStock(true);
    setProdImageUrl(STUDIO_IMAGE_PRESETS.dress);
    setProdSizesText('S, M, L, XL');
    setProdColorsText('Studio Crimson, Ivory Pearl');
    setProdNewArrival(true);
    setProdTrending(false);
    setProdBestSeller(false);
    setProdSpecialOffer(false);
    setProdError('');
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setProdName(product.name);
    setProdDesc(product.description);
    setProdCatId(product.categoryId);
    setProdPrice(String(product.price));
    setProdSalePrice(String(product.salePrice || 0));
    setProdStock(String(product.stock));
    setProdInStock(product.inStock);
    setProdImageUrl(product.imageUrl);
    setProdSizesText(product.sizes.join(', '));
    setProdColorsText(product.colors.join(', '));
    setProdNewArrival(product.isNewArrival);
    setProdTrending(product.isTrending);
    setProdBestSeller(product.isBestSeller);
    setProdSpecialOffer(product.isSpecialOffer);
    setProdError('');
    setProductModalOpen(true);
  };

  const handleImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'product' | 'category'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProdUploading(true);
    setProdError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      if (target === 'product') {
        setProdImageUrl(dataUrl);
      } else {
        setCatImageUrl(dataUrl);
      }
    } catch (err) {
      setProdError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setProdUploading(false);
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProdError('');
    const cat = categories.find((c) => c.id === prodCatId) || categories[0];
    if (!cat) {
      setProdError('Please select a category.');
      return;
    }
    const priceNum = Number(prodPrice);
    const saleNum = Number(prodSalePrice || 0);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setProdError('Please enter a valid regular price.');
      return;
    }
    if (saleNum >= priceNum) {
      setProdError('Sale price must be lower than the regular price (or 0 for no discount).');
      return;
    }

    setProdSaving(true);
    try {
      await saveProduct({
        id: editingProductId,
        name: prodName,
        description: prodDesc,
        categoryId: cat.id,
        categoryName: cat.name,
        price: priceNum,
        salePrice: saleNum,
        stock: Number(prodStock || 0),
        inStock: prodInStock,
        imageUrl: prodImageUrl,
        sizes: prodSizesText.split(',').map((s) => s.trim()).filter(Boolean),
        colors: prodColorsText.split(',').map((c) => c.trim()).filter(Boolean),
        isNewArrival: prodNewArrival,
        isTrending: prodTrending,
        isBestSeller: prodBestSeller,
        isSpecialOffer: prodSpecialOffer,
      });
      setProductModalOpen(false);
    } catch (err) {
      setProdError(err instanceof Error ? err.message : 'Could not save product.');
    } finally {
      setProdSaving(false);
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setCatSaving(true);
    try {
      await saveCategory({
        id: editingCatId,
        name: catName,
        description: catDesc,
        imageUrl: catImageUrl,
        displayOrder: Number(catOrder || 10),
        isFeatured: true,
      });
      setEditingCatId(undefined);
      setCatName('');
      setCatDesc('');
    } finally {
      setCatSaving(false);
    }
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatDesc(cat.description || '');
    setCatImageUrl(cat.imageUrl || STUDIO_IMAGE_PRESETS.handbag);
    setCatOrder(String(cat.displayOrder));
  };

  const handleOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim() || !offerCode.trim()) return;
    setOfferSaving(true);
    try {
      await saveOffer({
        id: editingOfferId,
        title: offerTitle,
        code: offerCode,
        discountPercent: Number(offerPercent || 10),
        minOrderAmount: Number(offerMinOrder || 0),
        description: offerDesc,
        active: offerActive,
      });
      setEditingOfferId(undefined);
      setOfferTitle('');
      setOfferCode('');
      setOfferDesc('');
    } finally {
      setOfferSaving(false);
    }
  };

  const handleEditOffer = (offer: Offer) => {
    setEditingOfferId(offer.id);
    setOfferTitle(offer.title);
    setOfferCode(offer.code);
    setOfferPercent(String(offer.discountPercent));
    setOfferMinOrder(String(offer.minOrderAmount));
    setOfferDesc(offer.description || '');
    setOfferActive(offer.active);
  };

  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9B0F1A] font-semibold">
            Store Management Console
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-stone-900">
            Glow &amp; Grace Admin Studio
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!hasLiveCatalog && (
            <button
              type="button"
              onClick={() => void syncStarterCatalog()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#9B0F1A] text-[#9B0F1A] text-xs font-semibold hover:bg-[#FDF3F4] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Starter Catalog</span>
            </button>
          )}
          <button
            type="button"
            onClick={openAddProduct}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#9B0F1A] text-white text-xs sm:text-sm font-semibold hover:bg-[#820B15] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Compact Mobile-Friendly Store Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Catalog Products</p>
          <p className="text-2xl font-semibold text-stone-900 tabular-nums mt-1">
            {products.length}
          </p>
        </div>
        <div className="border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Categories</p>
          <p className="text-2xl font-semibold text-stone-900 tabular-nums mt-1">
            {categories.length}
          </p>
        </div>
        <div className="border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Pending Orders</p>
          <p className="text-2xl font-semibold text-[#9B0F1A] tabular-nums mt-1">
            {pendingOrdersCount}
          </p>
        </div>
        <div className="border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Gross Revenue</p>
          <p className="text-2xl font-semibold text-stone-900 tabular-nums mt-1">
            {formatCurrency(totalRevenue)}
          </p>
        </div>
      </div>

      {/* Mobile-Scrollable Tab Bar */}
      <div className="flex overflow-x-auto gap-1 p-1 bg-stone-100 border border-stone-200">
        {[
          { id: 'products' as const, label: 'Products', icon: Package },
          { id: 'categories' as const, label: 'Categories', icon: FolderPlus },
          { id: 'offers' as const, label: 'Offers & Discounts', icon: Percent },
          { id: 'orders' as const, label: `Orders (${orders.length})`, icon: ShoppingBag },
          { id: 'settings' as const, label: 'Store Settings', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                if (item.id === 'settings') setSettingsDraft(settings);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-white text-[#9B0F1A] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PRODUCTS MANAGEMENT */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products by name or category..."
                className="w-full pl-9 pr-4 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <p className="text-xs text-stone-500">
              Tap +/- to adjust daily stock instantly on mobile.
            </p>
          </div>

          <div className="space-y-3">
            {filteredProducts.map((prod) => {
              const hasDiscount = prod.salePrice > 0 && prod.salePrice < prod.price;
              return (
                <div
                  key={prod.id}
                  className="border border-stone-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 object-cover border border-stone-200 bg-stone-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-stone-500">
                        {prod.categoryName}
                      </p>
                      <h3 className="text-sm sm:text-base font-semibold text-stone-900 truncate">
                        {prod.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs tabular-nums">
                        <span className="font-semibold text-[#9B0F1A]">
                          {formatCurrency(hasDiscount ? prod.salePrice : prod.price)}
                        </span>
                        {hasDiscount && (
                          <span className="text-stone-400 line-through">
                            {formatCurrency(prod.price)}
                          </span>
                        )}
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span
                          className={
                            prod.inStock && prod.stock > 0
                              ? 'text-emerald-700 font-medium'
                              : 'text-stone-500'
                          }
                        >
                          {prod.inStock && prod.stock > 0
                            ? `In Stock (${prod.stock})`
                            : 'Out of Stock'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Mobile-Friendly Controls */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-stone-100">
                    <div className="inline-flex items-center border border-stone-300 h-9">
                      <button
                        type="button"
                        onClick={() =>
                          void quickUpdateStock(prod, prod.stock - 1, prod.stock - 1 > 0)
                        }
                        aria-label="Decrease stock"
                        className="w-8 h-full flex items-center justify-center text-stone-600 hover:bg-stone-50 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-xs font-semibold tabular-nums">
                        {prod.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => void quickUpdateStock(prod, prod.stock + 1, true)}
                        aria-label="Increase stock"
                        className="w-8 h-full flex items-center justify-center text-stone-600 hover:bg-stone-50 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void quickUpdateStock(prod, prod.stock, !(prod.inStock && prod.stock > 0))
                      }
                      className={`px-3 h-9 text-xs font-semibold border cursor-pointer ${
                        prod.inStock && prod.stock > 0
                          ? 'border-emerald-700/40 text-emerald-800 bg-emerald-50'
                          : 'border-stone-300 text-stone-600 bg-stone-50'
                      }`}
                    >
                      {prod.inStock && prod.stock > 0 ? 'Available' : 'Hidden / Sold Out'}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditProduct(prod)}
                      className="inline-flex items-center gap-1.5 px-3 h-9 border border-stone-300 text-stone-800 text-xs font-semibold hover:border-stone-900 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteId === prod.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            void deleteProduct(prod.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 h-9 bg-[#9B0F1A] text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 h-9 border border-stone-300 text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(prod.id)}
                        aria-label={`Delete ${prod.name}`}
                        className="w-9 h-9 border border-stone-300 flex items-center justify-center text-stone-500 hover:text-[#9B0F1A] hover:border-[#9B0F1A] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCategorySubmit}
            className="lg:col-span-5 border border-stone-200 bg-white p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-xl text-stone-900">
              {editingCatId ? 'Edit Category' : 'Add Product Category'}
            </h2>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Bridal & Festive"
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Description</label>
              <textarea
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short category summary..."
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Display Order
              </label>
              <input
                type="number"
                value={catOrder}
                onChange={(e) => setCatOrder(e.target.value)}
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Category Image (Upload or URL)
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={catImageUrl}
                  alt="Category preview"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 object-cover border border-stone-200 shrink-0"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 border border-stone-300 text-xs font-medium cursor-pointer hover:border-stone-900">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageFileUpload(e, 'category')}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={catSaving}
                className="flex-1 py-2.5 bg-[#9B0F1A] text-white text-xs font-semibold hover:bg-[#820B15] cursor-pointer"
              >
                {catSaving ? 'Saving...' : editingCatId ? 'Update Category' : 'Add Category'}
              </button>
              {editingCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(undefined);
                    setCatName('');
                    setCatDesc('');
                  }}
                  className="px-4 py-2.5 border border-stone-300 text-xs cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="border border-stone-200 bg-white p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={cat.imageUrl || STUDIO_IMAGE_PRESETS.handbag}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 object-cover border border-stone-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-stone-900 truncate">{cat.name}</p>
                    <p className="text-xs text-stone-500 truncate">
                      Order #{cat.displayOrder} · {cat.description || cat.slug}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEditCategory(cat)}
                    className="px-3 py-1.5 border border-stone-300 text-xs font-medium hover:border-stone-900 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteCategory(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="p-2 border border-stone-300 text-stone-500 hover:text-[#9B0F1A] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: OFFERS & DISCOUNTS */}
      {tab === 'offers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleOfferSubmit}
            className="lg:col-span-5 border border-stone-200 bg-white p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-xl text-stone-900">
              {editingOfferId ? 'Edit Special Offer' : 'Create Discount / Promo Code'}
            </h2>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Campaign Title *
              </label>
              <input
                type="text"
                required
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                placeholder="Weekend Studio Privilege"
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Promo Code *
                </label>
                <input
                  type="text"
                  required
                  value={offerCode}
                  onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
                  placeholder="SAVE20"
                  className="w-full border border-stone-300 px-3 py-2 font-mono text-sm uppercase focus:outline-none focus:border-[#9B0F1A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Discount % *
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  required
                  value={offerPercent}
                  onChange={(e) => setOfferPercent(e.target.value)}
                  className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Minimum Order Amount (Rs.)
              </label>
              <input
                type="number"
                min={0}
                value={offerMinOrder}
                onChange={(e) => setOfferMinOrder(e.target.value)}
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Description</label>
              <textarea
                rows={2}
                value={offerDesc}
                onChange={(e) => setOfferDesc(e.target.value)}
                placeholder="Valid across all clothing, handbags, and skincare..."
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={offerActive}
                onChange={(e) => setOfferActive(e.target.checked)}
                className="accent-[#9B0F1A]"
              />
              <span>Offer Active on Storefront &amp; Checkout</span>
            </label>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={offerSaving}
                className="flex-1 py-2.5 bg-[#9B0F1A] text-white text-xs font-semibold hover:bg-[#820B15] cursor-pointer"
              >
                {offerSaving ? 'Saving...' : editingOfferId ? 'Update Offer' : 'Create Offer'}
              </button>
              {editingOfferId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingOfferId(undefined);
                    setOfferTitle('');
                    setOfferCode('');
                    setOfferDesc('');
                  }}
                  className="px-4 py-2.5 border border-stone-300 text-xs cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="border border-stone-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold px-2.5 py-0.5 bg-[#FDF3F4] text-[#9B0F1A] border border-[#9B0F1A]/30">
                      {offer.code}
                    </span>
                    <span className="text-xs font-semibold text-stone-900">
                      {offer.discountPercent}% Off
                    </span>
                    <span className="text-xs text-stone-500">
                      · {offer.active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-stone-900 mt-2">{offer.title}</p>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Min order: {formatCurrency(offer.minOrderAmount)} · {offer.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEditOffer(offer)}
                    className="px-3 py-1.5 border border-stone-300 text-xs font-medium hover:border-stone-900 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteOffer(offer.id)}
                    aria-label={`Delete ${offer.code}`}
                    className="p-2 border border-stone-300 text-stone-500 hover:text-[#9B0F1A] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOMER ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="border border-stone-200 bg-stone-50 p-10 text-center text-sm text-stone-500">
              No customer orders received yet. Incoming orders appear here in real time.
            </div>
          ) : (
            orders.map((ord) => {
              const cleanPhone = ord.customerPhone.replace(/[^0-9]/g, '');
              const customerWaHref = formatWhatsAppHref(
                ord.customerPhone,
                `Hello ${ord.customerName}, regarding your Glow & Grace Studio order ${ord.orderNumber}.`
              );

              return (
                <div key={ord.id} className="border border-stone-200 bg-white p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-stone-100">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-base font-semibold text-stone-900">
                          {ord.orderNumber}
                        </span>
                        <span className="text-xs text-stone-500">
                          {formatFirestoreDate(ord.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-stone-900">
                        {ord.customerName}
                      </p>
                      <p className="text-xs text-stone-600">
                        Phone:{' '}
                        <a
                          href={`tel:${ord.customerPhone}`}
                          className="text-[#9B0F1A] font-medium hover:underline"
                        >
                          {ord.customerPhone}
                        </a>
                        {ord.customerEmail && ` · Email: ${ord.customerEmail}`}
                      </p>
                      <p className="text-xs text-stone-600">
                        Address: {ord.shippingAddress}, {ord.shippingCity}
                        {ord.postalCode ? ` (${ord.postalCode})` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-semibold text-[#9B0F1A] tabular-nums">
                        {formatCurrency(ord.totalAmount)}
                      </span>
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          void updateOrderStatus(
                            ord.id,
                            ord.orderNumber,
                            e.target.value as OrderStatus
                          )
                        }
                        aria-label={`Update status for ${ord.orderNumber}`}
                        className="border border-stone-300 px-3 py-2 text-xs font-semibold bg-white focus:outline-none focus:border-[#9B0F1A] cursor-pointer"
                      >
                        {(['Pending', 'Confirmed', 'Preparing', 'Shipped', 'Delivered', 'Cancelled'] as const).map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                      {cleanPhone && (
                        <a
                          href={customerWaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap"
                        >
                          WhatsApp Customer
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600">
                    <div className="space-y-1">
                      {ord.items.map((item, idx) => (
                        <p key={idx}>
                          • {item.name} ({item.selectedSize}, {item.selectedColor}) × {item.quantity}{' '}
                          — <span className="tabular-nums font-medium">{formatCurrency(item.price * item.quantity)}</span>
                        </p>
                      ))}
                    </div>
                    <div className="sm:text-right space-y-1">
                      <p>
                        Payment: <strong className="uppercase">{ord.paymentMethod}</strong> · Delivery:{' '}
                        <strong className="capitalize">{ord.deliveryMethod}</strong>
                      </p>
                      {ord.promoCode && (
                        <p>
                          Promo: <strong className="font-mono">{ord.promoCode}</strong> (-
                          {formatCurrency(ord.discountAmount)})
                        </p>
                      )}
                      {ord.deliveryNotes && (
                        <p className="text-stone-500">Note: {ord.deliveryNotes}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 5: STORE SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSettingsSaving(true);
            try {
              await saveStoreSettings(settingsDraft);
            } finally {
              setSettingsSaving(false);
            }
          }}
          className="max-w-2xl border border-stone-200 bg-white p-6 space-y-4"
        >
          <h2 className="font-display text-xl text-stone-900">Storefront Configuration</h2>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              WhatsApp Business Number (with country code)
            </label>
            <input
              type="text"
              required
              value={settingsDraft.whatsappNumber}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
              }
              className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Top Announcement Banner Text
            </label>
            <input
              type="text"
              value={settingsDraft.announcementText}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })
              }
              className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Free Shipping Above (Rs.)
              </label>
              <input
                type="number"
                value={settingsDraft.freeShippingThreshold}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    freeShippingThreshold: Number(e.target.value),
                  })
                }
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Standard Courier Fee
              </label>
              <input
                type="number"
                value={settingsDraft.standardShippingFee}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    standardShippingFee: Number(e.target.value),
                  })
                }
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Express Courier Fee
              </label>
              <input
                type="number"
                value={settingsDraft.expressShippingFee}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    expressShippingFee: Number(e.target.value),
                  })
                }
                className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={settingsSaving}
            className="px-6 py-2.5 bg-[#9B0F1A] text-white text-xs font-semibold hover:bg-[#820B15] cursor-pointer"
          >
            {settingsSaving ? 'Saving...' : 'Save Store Settings'}
          </button>
        </form>
      )}

      {/* ADD / EDIT PRODUCT MODAL (Mobile-Ready) */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editingProductId ? 'Edit Product' : 'Add New Product'}
        >
          <div className="bg-white w-full max-w-2xl min-h-screen sm:min-h-0 sm:max-h-[92vh] overflow-y-auto border border-stone-200 shadow-2xl">
            <div className="sticky top-0 z-10 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-xl text-stone-900">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close product editor"
                className="w-9 h-9 flex items-center justify-center text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Crimson Velvet Evening Tote"
                  className="w-full border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:border-[#9B0F1A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={prodCatId}
                    onChange={(e) => setProdCatId(e.target.value)}
                    className="w-full border border-stone-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#9B0F1A]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:border-[#9B0F1A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Regular Price (Rs.) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:border-[#9B0F1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Sale Price (0 = No Sale)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={prodSalePrice}
                    onChange={(e) => setProdSalePrice(e.target.value)}
                    className="w-full border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:border-[#9B0F1A]"
                  />
                </div>
              </div>

              {/* Image Upload & Studio Presets */}
              <div className="border border-stone-200 bg-stone-50 p-4 space-y-3">
                <label className="block text-xs font-semibold text-stone-700">
                  Product Image (Upload from Phone/PC or Choose Studio Photo) *
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <img
                    src={prodImageUrl}
                    alt="Product preview"
                    referrerPolicy="no-referrer"
                    className="w-24 h-20 object-cover border border-stone-300 bg-white shrink-0"
                  />
                  <div className="space-y-2 flex-1 w-full">
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-stone-300 text-xs font-semibold text-stone-800 hover:border-[#9B0F1A] cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#9B0F1A]" />
                      <span>{prodUploading ? 'Optimizing Image...' : 'Upload Image File'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleImageFileUpload(e, 'product')}
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="text"
                      value={prodImageUrl.startsWith('data:') ? '' : prodImageUrl}
                      onChange={(e) => setProdImageUrl(e.target.value)}
                      placeholder="Or paste an image URL..."
                      className="w-full bg-white border border-stone-300 px-3 py-1.5 text-xs focus:outline-none focus:border-[#9B0F1A]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(STUDIO_IMAGE_PRESETS).map(([key, url]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setProdImageUrl(url)}
                      className={`px-2.5 py-1 text-[11px] border capitalize cursor-pointer ${
                        prodImageUrl === url
                          ? 'border-[#9B0F1A] bg-[#FDF3F4] text-[#9B0F1A] font-semibold'
                          : 'border-stone-300 bg-white text-stone-600'
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Describe fabric, materials, dimensions, or skincare benefits..."
                  className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Sizes (comma separated)
                  </label>
                  <input
                    type="text"
                    value={prodSizesText}
                    onChange={(e) => setProdSizesText(e.target.value)}
                    placeholder="XS, S, M, L, XL"
                    className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Colors / Shades (comma separated)
                  </label>
                  <input
                    type="text"
                    value={prodColorsText}
                    onChange={(e) => setProdColorsText(e.target.value)}
                    placeholder="Crimson Red, Soft Gold"
                    className="w-full border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-[#9B0F1A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                {[
                  { label: 'In Stock', checked: prodInStock, set: setProdInStock },
                  { label: 'New Arrival', checked: prodNewArrival, set: setProdNewArrival },
                  { label: 'Trending', checked: prodTrending, set: setProdTrending },
                  { label: 'Best Seller', checked: prodBestSeller, set: setProdBestSeller },
                  { label: 'Special Offer', checked: prodSpecialOffer, set: setProdSpecialOffer },
                ].map((flag) => (
                  <button
                    key={flag.label}
                    type="button"
                    onClick={() => flag.set(!flag.checked)}
                    className={`flex items-center gap-2 px-3 py-2 border text-xs font-medium cursor-pointer ${
                      flag.checked
                        ? 'border-[#9B0F1A] bg-[#FDF3F4] text-[#9B0F1A]'
                        : 'border-stone-300 bg-white text-stone-600'
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 ${flag.checked ? 'opacity-100' : 'opacity-20'}`} />
                    <span>{flag.label}</span>
                  </button>
                ))}
              </div>

              {prodError && (
                <div className="p-3 bg-[#FDF3F4] border border-[#9B0F1A]/30 text-xs text-[#9B0F1A]">
                  {prodError}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={prodSaving || prodUploading}
                  className="flex-1 py-3 bg-[#9B0F1A] text-white text-sm font-semibold hover:bg-[#820B15] disabled:opacity-50 cursor-pointer"
                >
                  {prodSaving
                    ? 'Saving to Store...'
                    : editingProductId
                      ? 'Save Changes'
                      : 'Publish Product'}
                </button>
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-3 border border-stone-300 text-sm font-medium text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
