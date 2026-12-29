import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useMosque, makeShopGalleryKey } from '../context/MosqueContext';
import { ShopProduct, ShopProductVariant, ShopOrder, ShopOrderStatus } from '../types';
import {
  generateUpiQrDataUrl,
  optimizeGalleryImage,
  optimizePaymentProofImage,
  DEFAULT_MOSQUE_QR_URL,
} from '../lib/qrHelper';
import { ProductLightboxModal } from './ProductLightboxModal';
import { MyOrdersTrackingTab } from './MyOrdersTrackingTab';
import { SadarOrdersTab } from './SadarOrdersTab';
import {
  ShoppingBag,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Edit3,
  SlidersHorizontal,
  Search,
  Upload,
  CheckCircle2,
  MapPin,
  Phone,
  User,
  QrCode,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  Package,
  ClipboardList,
  ShieldCheck,
  X,
  Mail,
  AlertCircle,
  Tag,
  Image as ImageIcon,
  Palette,
  ChevronLeft,
  ChevronRight,
  Star,
  Maximize2,
  Truck,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react';

const MAX_PRODUCT_VARIANTS = 12;
const MAX_GALLERY_PHOTOS = 6;

const PRESET_VARIANT_COLORS: Array<{ name: string; hex: string }> = [
  { name: 'Emerald', hex: '#047857' },
  { name: 'White', hex: '#F8FAFC' },
  { name: 'Black', hex: '#111827' },
  { name: 'Navy', hex: '#1E3A8A' },
  { name: 'Maroon', hex: '#881337' },
  { name: 'Gold', hex: '#CA8A04' },
  { name: 'Beige', hex: '#D6C7B2' },
  { name: 'Sky Blue', hex: '#0284C7' },
];

function makeCartKey(productId: string, variantId?: string): string {
  return variantId ? `${productId}::${variantId}` : productId;
}

function parseCartKey(cartKey: string): { productId: string; variantId?: string } {
  const sepIndex = cartKey.indexOf('::');
  if (sepIndex === -1) return { productId: cartKey };
  return {
    productId: cartKey.slice(0, sepIndex),
    variantId: cartKey.slice(sepIndex + 2) || undefined,
  };
}

function formatVariantLabel(variant: { designName?: string; colorName?: string }): string {
  return [variant.designName?.trim(), variant.colorName?.trim()].filter(Boolean).join(' · ');
}

function moveArrayItem<T>(arr: T[], fromIndex: number, toIndex: number): T[] {
  if (toIndex < 0 || toIndex >= arr.length || fromIndex === toIndex) return arr;
  const copy = [...arr];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

function promoteArrayItem<T>(arr: T[], index: number): T[] {
  if (index <= 0 || index >= arr.length) return arr;
  const copy = [...arr];
  const [picked] = copy.splice(index, 1);
  copy.unshift(picked);
  return copy;
}

interface VariantDraft {
  id: string;
  designName: string;
  colorName: string;
  colorHex: string;
  priceInput: string;
  images: string[];
  inStock: boolean;
}

interface CartItem {
  cartKey: string;
  product: ShopProduct;
  variant?: ShopProductVariant;
  unitPrice: number;
  displayImage?: string;
  variantLabel?: string;
  quantity: number;
}

interface PostOfficeOption {
  name: string;
  block: string;
  district: string;
  state: string;
}

interface ShoppingStoreViewProps {
  initialTab?: 'catalog' | 'my_orders';
}

export const ShoppingStoreView: React.FC<ShoppingStoreViewProps> = ({ initialTab = 'catalog' }) => {
  const {
    language,
    settings,
    isAdminRole,
    unlockModuleWithCredentials,
    lockModuleSession,
    shopProducts,
    shopProductGalleries,
    ensureShopGalleriesSubscribed,
    shopOrders,
    addShopProduct,
    updateShopProduct,
    deleteShopProduct,
    adjustShopProductPrice,
    placeShopOrder,
    updateShopOrderStatus,
    updateShopOrderDetails,
    getShopPaymentProfile,
  } = useMosque();

  // Subscribe to multi-angle galleries on demand when Shopping Store is opened
  useEffect(() => {
    ensureShopGalleriesSubscribed();
  }, [ensureShopGalleriesSubscribed]);

  // Storefront tabs (Catalog + My Orders for all customers; Admin Orders for Sadar)
  const [storeTab, setStoreTab] = useState<'catalog' | 'my_orders' | 'orders'>(initialTab);
  useEffect(() => {
    setStoreTab(initialTab);
  }, [initialTab]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Cart state (persisted locally for convenience)
  const [cart, setCart] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('masjid_shop_cart');
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Admin-Only Store Auth & Product Editor Modals
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState<boolean>(false);
  const [storeAdminId, setStoreAdminId] = useState<string>('');
  const [storeAdminPass, setStoreAdminPass] = useState<string>('');
  const [showStoreAdminPass, setShowStoreAdminPass] = useState<boolean>(false);
  const [storeAdminLoading, setStoreAdminLoading] = useState<boolean>(false);
  const [storeAdminError, setStoreAdminError] = useState<string>('');
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<ShopProduct | null>(null);

  // Quick Price Adjust popover/inline state
  const [adjustingProductId, setAdjustingProductId] = useState<string | null>(null);
  const [quickPriceInput, setQuickPriceInput] = useState<string>('');
  const [keepPreviousMrp, setKeepPreviousMrp] = useState<boolean>(true);
  const [adjustingBusy, setAdjustingBusy] = useState<boolean>(false);

  // Active design/color variant & active angle image index per product card
  const [selectedVariantsByProduct, setSelectedVariantsByProduct] = useState<Record<string, string>>({});
  const [activeImageIndexByProduct, setActiveImageIndexByProduct] = useState<Record<string, number>>({});
  const touchStartXRef = useRef<Record<string, number>>({});

  // Full-screen High-Resolution Pinch & Zoom Lightbox state
  const [lightboxState, setLightboxState] = useState<{
    productId: string;
    imageIndex: number;
  } | null>(null);

  // Product Add/Edit Form state
  const [prodName, setProdName] = useState<string>('');
  const [prodCategory, setProdCategory] = useState<string>('Islamic Books');
  const [prodPrice, setProdPrice] = useState<string>('');
  const [prodOriginalPrice, setProdOriginalPrice] = useState<string>('');
  const [prodDescription, setProdDescription] = useState<string>('');
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [prodInStock, setProdInStock] = useState<boolean>(true);
  const [prodVariants, setProdVariants] = useState<VariantDraft[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState<boolean>(false);
  const [uploadingVariantId, setUploadingVariantId] = useState<string | null>(null);
  const [uploadProgressText, setUploadProgressText] = useState<string>('');
  const [savingProduct, setSavingProduct] = useState<boolean>(false);
  const [productFormError, setProductFormError] = useState<string>('');

  // Checkout Form + PIN Code Auto Location
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [pincode, setPincode] = useState<string>('');
  const [pinLookupStatus, setPinLookupStatus] = useState<'idle' | 'loading' | 'found' | 'not_found' | 'error'>('idle');
  const [postOffices, setPostOffices] = useState<PostOfficeOption[]>([]);
  const [areaOrPostOffice, setAreaOrPostOffice] = useState<string>('');
  const [cityOrDistrict, setCityOrDistrict] = useState<string>('');
  const [stateName, setStateName] = useState<string>('');
  const [streetAddress, setStreetAddress] = useState<string>('');
  const [upiRef, setUpiRef] = useState<string>('');
  const [paymentProofUrl, setPaymentProofUrl] = useState<string>('');
  const [uploadingPaymentProof, setUploadingPaymentProof] = useState<boolean>(false);
  const [checkoutError, setCheckoutError] = useState<string>('');
  const [placingOrder, setPlacingOrder] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ShopOrder | null>(null);

  // Customer device-saved orders & phone for automatic My Orders tracking
  const [mySavedOrderIds, setMySavedOrderIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('masjid_my_shop_order_ids');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [mySavedPhone, setMySavedPhone] = useState<string>(() => {
    try {
      return localStorage.getItem('masjid_my_shop_phone') || '';
    } catch {
      return '';
    }
  });

  // UPI QR generation state
  const [checkoutQrUrl, setCheckoutQrUrl] = useState<string>(DEFAULT_MOSQUE_QR_URL);
  const [copiedUpi, setCopiedUpi] = useState<boolean>(false);

  // Payment gate validation: Confirm Order stays strictly disabled until 12-digit UTR + screenshot proof
  const isValidUtr = /^\d{12}$/.test(upiRef.trim());
  const hasPaymentProof = paymentProofUrl.trim().length > 0;
  const isPaymentVerifiedForOrder = isValidUtr && hasPaymentProof;

  // Resolve full multi-angle gallery array for a product (or its active variant) with clean fallback
  const resolveProductGallery = useCallback(
    (product: ShopProduct, activeVariant?: ShopProductVariant): string[] => {
      if (activeVariant) {
        const variantGallery = shopProductGalleries[makeShopGalleryKey(product.id, activeVariant.id)];
        if (variantGallery && variantGallery.length > 0) return variantGallery;
        if (activeVariant.imageUrl) return [activeVariant.imageUrl];
      }
      const mainGallery = shopProductGalleries[makeShopGalleryKey(product.id, 'main')];
      if (mainGallery && mainGallery.length > 0) return mainGallery;
      return product.imageUrl ? [product.imageUrl] : [];
    },
    [shopProductGalleries]
  );

  useEffect(() => {
    try {
      localStorage.setItem('masjid_shop_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  // Derived cart items synced cleanly against live shopProducts & their variants
  const cartItems: CartItem[] = useMemo(() => {
    const items: CartItem[] = [];
    for (const [cartKey, qty] of Object.entries(cart)) {
      if (qty <= 0) continue;
      const { productId, variantId } = parseCartKey(cartKey);
      const product = shopProducts.find((p) => p.id === productId);
      if (!product) continue;

      if (variantId) {
        const variant = product.variants?.find((v) => v.id === variantId);
        if (!variant) continue;
        const unitPrice = variant.price !== undefined ? variant.price : product.price;
        items.push({
          cartKey,
          product,
          variant,
          unitPrice,
          displayImage: variant.imageUrl || product.imageUrl,
          variantLabel: formatVariantLabel(variant),
          quantity: qty,
        });
      } else {
        items.push({
          cartKey,
          product,
          unitPrice: product.price,
          displayImage: product.imageUrl,
          quantity: qty,
        });
      }
    }
    return items;
  }, [cart, shopProducts]);

  const totalCartCount = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.quantity, 0),
    [cartItems]
  );

  const totalCartAmount = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [cartItems]
  );

  const shopPaymentProfile = getShopPaymentProfile();
  const targetOrderEmail = (settings.shopOrderEmail || 'jamamasjiddaharpur@gmail.com').trim();

  // Generate dynamic UPI QR whenever cart modal or amount changes
  useEffect(() => {
    let active = true;
    const resolveQr = async () => {
      if (shopPaymentProfile.qrCodeMode === 'custom_image' && shopPaymentProfile.customQrImageUrl) {
        if (active) setCheckoutQrUrl(shopPaymentProfile.customQrImageUrl);
        return;
      }
      if (
        (shopPaymentProfile.qrCodeMode === 'auto_upi' || shopPaymentProfile.upiId.trim().length > 0) &&
        shopPaymentProfile.upiId.trim().length > 0
      ) {
        const dataUrl = await generateUpiQrDataUrl(
          shopPaymentProfile.upiId,
          shopPaymentProfile.upiPayeeName,
          totalCartAmount > 0 ? totalCartAmount : undefined
        );
        if (active) setCheckoutQrUrl(dataUrl);
        return;
      }
      if (active) setCheckoutQrUrl(DEFAULT_MOSQUE_QR_URL);
    };
    void resolveQr();
    return () => {
      active = false;
    };
  }, [
    shopPaymentProfile.qrCodeMode,
    shopPaymentProfile.customQrImageUrl,
    shopPaymentProfile.upiId,
    shopPaymentProfile.upiPayeeName,
    totalCartAmount,
  ]);

  // Automatic PIN Code Lookup when 6 digits entered
  useEffect(() => {
    const cleanPin = pincode.replace(/\D/g, '');
    if (cleanPin.length !== 6) {
      if (cleanPin.length < 6) {
        setPinLookupStatus('idle');
        setPostOffices([]);
      }
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setPinLookupStatus('loading');
      try {
        let resolvedOffices: PostOfficeOption[] = [];
        let resolvedDistrict = '';
        let resolvedState = '';

        // 1. Primary: Backend proxy avoids iframe CORS issues
        try {
          const res = await fetch(`/api/pincode/${cleanPin}`);
          if (res.ok) {
            const payload = await res.json();
            if (payload?.ok && Array.isArray(payload.postOffices) && payload.postOffices.length > 0) {
              resolvedOffices = payload.postOffices;
              resolvedDistrict = payload.district || payload.postOffices[0].district || '';
              resolvedState = payload.state || payload.postOffices[0].state || '';
            }
          } else if (res.status === 404) {
            if (!cancelled) {
              setPostOffices([]);
              setPinLookupStatus('not_found');
            }
            return;
          }
        } catch {
          // fall through to direct India Post API
        }

        // 2. Fallback: direct India Post endpoint if backend didn't respond
        if (resolvedOffices.length === 0) {
          const directRes = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`);
          if (directRes.ok) {
            const raw = await directRes.json();
            const first = Array.isArray(raw) ? raw[0] : null;
            if (first?.Status === 'Success' && Array.isArray(first.PostOffice) && first.PostOffice.length > 0) {
              resolvedOffices = first.PostOffice.map((po: any) => ({
                name: String(po.Name || '').trim(),
                block: String(po.Block || '').trim(),
                district: String(po.District || '').trim(),
                state: String(po.State || '').trim(),
              }));
              resolvedDistrict = resolvedOffices[0].district;
              resolvedState = resolvedOffices[0].state;
            } else {
              if (!cancelled) {
                setPostOffices([]);
                setPinLookupStatus('not_found');
              }
              return;
            }
          }
        }

        if (!cancelled) {
          if (resolvedOffices.length > 0) {
            setPostOffices(resolvedOffices);
            setAreaOrPostOffice(resolvedOffices[0].name);
            setCityOrDistrict(resolvedDistrict);
            setStateName(resolvedState);
            setPinLookupStatus('found');
          } else {
            setPostOffices([]);
            setPinLookupStatus('error');
          }
        }
      } catch {
        if (!cancelled) {
          setPostOffices([]);
          setPinLookupStatus('error');
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [pincode]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    shopProducts.forEach((p) => {
      if (p.category?.trim()) set.add(p.category.trim());
    });
    return ['ALL', ...Array.from(set)];
  }, [shopProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shopProducts.filter((p) => {
      const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
      const matchesVariant = (p.variants || []).some(
        (v) =>
          (v.colorName || '').toLowerCase().includes(q) ||
          (v.designName || '').toLowerCase().includes(q)
      );
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        matchesVariant;
      return matchesCat && matchesSearch;
    });
  }, [shopProducts, selectedCategory, searchQuery]);

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[cartKey] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[cartKey];
        return copy;
      }
      return { ...prev, [cartKey]: nextQty };
    });
  };

  const openAdminLoginModal = () => {
    setStoreAdminId('');
    setStoreAdminPass('');
    setShowStoreAdminPass(false);
    setStoreAdminError('');
    setIsAdminLoginOpen(true);
  };

  const handleStoreAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setStoreAdminError('');
    if (!storeAdminId.trim() || !storeAdminPass.trim()) {
      setStoreAdminError(
        language === 'ur'
          ? 'براہِ کرم ایڈمن کی آئی ڈی اور پاس ورڈ درج کریں۔'
          : language === 'hi'
            ? 'कृपया एडमिन आईडी और पासवर्ड दर्ज करें।'
            : 'Please enter Admin ID and Password.'
      );
      return;
    }
    setStoreAdminLoading(true);
    try {
      const res = await unlockModuleWithCredentials('all', storeAdminId.trim(), storeAdminPass);
      if (res.success && res.tier === 'admin') {
        setIsAdminLoginOpen(false);
        setStoreAdminId('');
        setStoreAdminPass('');
        return;
      }
      if (res.success && res.tier !== 'admin') {
        // Strictly reject Sadar or Khazanchi credentials inside Shopping Store
        lockModuleSession();
        setStoreAdminError(
          language === 'ur'
            ? 'شاپنگ اسٹور صرف ایڈمن کی آئی ڈی اور پاس ورڈ سے ہینڈل ہوتا ہے۔ صدر یا خزانچی کی آئی ڈی یہاں مجاز نہیں ہے۔'
            : language === 'hi'
              ? 'शॉपिंग स्टोर केवल एडमिन आईडी और पासवर्ड से ही संचालित होता है। सदर या ख़ज़ांची की आईडी यहाँ मान्य नहीं है।'
              : 'Shopping Store is strictly managed by Admin ID & Password only. Sadar or Khazanchi credentials are not permitted here.'
        );
        return;
      }
      setStoreAdminError(
        res.error ||
          (language === 'ur'
            ? 'درج کردہ ایڈمن آئی ڈی یا پاس ورڈ درست نہیں ہے۔'
            : language === 'hi'
              ? 'दर्ज एडमिन आईडी या पासवर्ड गलत है।'
              : 'Invalid Admin ID or Password.')
      );
    } finally {
      setStoreAdminLoading(false);
    }
  };

  const openAddProductModal = () => {
    if (!isAdminRole) {
      openAdminLoginModal();
      return;
    }
    setEditingProduct(null);
    setProdName('');
    setProdCategory('Islamic Books');
    setProdPrice('');
    setProdOriginalPrice('');
    setProdDescription('');
    setProdImages([]);
    setProdInStock(true);
    setProdVariants([]);
    setUploadProgressText('');
    setProductFormError('');
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: ShopProduct) => {
    if (!isAdminRole) {
      openAdminLoginModal();
      return;
    }
    ensureShopGalleriesSubscribed();
    const existingMainGallery = shopProductGalleries[makeShopGalleryKey(product.id, 'main')];
    const hydratedMainImages =
      existingMainGallery && existingMainGallery.length > 0
        ? existingMainGallery.slice(0, MAX_GALLERY_PHOTOS)
        : product.imageUrl
          ? [product.imageUrl]
          : [];

    setEditingProduct(product);
    setProdName(product.name);
    setProdCategory(product.category || 'General');
    setProdPrice(String(product.price));
    setProdOriginalPrice(product.originalPrice && product.originalPrice > 0 ? String(product.originalPrice) : '');
    setProdDescription(product.description || '');
    setProdImages(hydratedMainImages);
    setProdInStock(product.inStock !== false);
    setProdVariants(
      (product.variants || []).map((v) => {
        const existingVarGallery = shopProductGalleries[makeShopGalleryKey(product.id, v.id)];
        const hydratedVarImages =
          existingVarGallery && existingVarGallery.length > 0
            ? existingVarGallery.slice(0, MAX_GALLERY_PHOTOS)
            : v.imageUrl
              ? [v.imageUrl]
              : [];
        return {
          id: v.id,
          designName: v.designName || '',
          colorName: v.colorName || '',
          colorHex: v.colorHex || '#047857',
          priceInput: v.price !== undefined ? String(v.price) : '',
          images: hydratedVarImages,
          inStock: v.inStock !== false,
        };
      })
    );
    setUploadProgressText('');
    setProductFormError('');
    setIsProductModalOpen(true);
  };

  const handleAddVariantDraft = () => {
    if (prodVariants.length >= MAX_PRODUCT_VARIANTS) return;
    const preset = PRESET_VARIANT_COLORS[prodVariants.length % PRESET_VARIANT_COLORS.length];
    const nextDraft: VariantDraft = {
      id: `var_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      designName: '',
      colorName: preset.name,
      colorHex: preset.hex,
      priceInput: '',
      images: [],
      inStock: true,
    };
    setProdVariants((prev) => [...prev, nextDraft]);
  };

  const handleUpdateVariantDraft = (variantId: string, patch: Partial<VariantDraft>) => {
    setProdVariants((prev) =>
      prev.map((v) => (v.id === variantId ? { ...v, ...patch } : v))
    );
  };

  const handleRemoveVariantDraft = (variantId: string) => {
    setProdVariants((prev) => prev.filter((v) => v.id !== variantId));
  };

  const handleVariantPhotoUpload = async (
    variantId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rawFiles = Array.from(e.target.files || []);
    e.target.value = '';
    if (rawFiles.length === 0) return;

    const imageFiles = rawFiles.filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setProductFormError(
        language === 'ur'
          ? 'براہ کرم صرف تصویر منتخب کریں'
          : language === 'hi'
            ? 'कृपया केवल इमेज फ़ाइल चुनें'
            : 'Please select image files only'
      );
      return;
    }

    const targetVariant = prodVariants.find((v) => v.id === variantId);
    const currentCount = targetVariant ? targetVariant.images.length : 0;
    const remaining = Math.max(0, MAX_GALLERY_PHOTOS - currentCount);
    if (remaining === 0) {
      setProductFormError(
        language === 'ur'
          ? `ہر ڈیزائن میں زیادہ سے زیادہ ${MAX_GALLERY_PHOTOS} تصاویر شامل کی جا سکتی ہیں`
          : language === 'hi'
            ? `हर डिज़ाइन में अधिकतम ${MAX_GALLERY_PHOTOS} फ़ोटो जोड़ी जा सकती हैं`
            : `Maximum ${MAX_GALLERY_PHOTOS} photos allowed per design/color`
      );
      return;
    }

    const filesToProcess = imageFiles.slice(0, remaining);
    setProductFormError('');
    setUploadingVariantId(variantId);
    try {
      const processed: string[] = [];
      for (let i = 0; i < filesToProcess.length; i++) {
        setUploadProgressText(`${i + 1}/${filesToProcess.length}`);
        const compressed = await optimizeGalleryImage(filesToProcess[i], 960, 122000);
        processed.push(compressed);
      }
      setProdVariants((prev) =>
        prev.map((v) =>
          v.id === variantId
            ? { ...v, images: [...v.images, ...processed].slice(0, MAX_GALLERY_PHOTOS) }
            : v
        )
      );
    } catch {
      setProductFormError(
        language === 'ur'
          ? 'ویریئنٹ فوٹو پروسیس کرنے میں خرابی'
          : language === 'hi'
            ? 'वेरिएंट फ़ोटो प्रोसेस करने में त्रुटि'
            : 'Failed to process variant photos'
      );
    } finally {
      setUploadingVariantId(null);
      setUploadProgressText('');
    }
  };

  const handleProductPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = Array.from(e.target.files || []);
    e.target.value = '';
    if (rawFiles.length === 0) return;

    const imageFiles = rawFiles.filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setProductFormError(
        language === 'ur'
          ? 'براہ کرم صرف تصویر منتخب کریں'
          : language === 'hi'
            ? 'कृपया केवल इमेज फ़ाइल चुनें'
            : 'Please select image files only'
      );
      return;
    }

    const remaining = Math.max(0, MAX_GALLERY_PHOTOS - prodImages.length);
    if (remaining === 0) {
      setProductFormError(
        language === 'ur'
          ? `زیادہ سے زیادہ ${MAX_GALLERY_PHOTOS} تصاویر شامل کی جا سکتی ہیں`
          : language === 'hi'
            ? `अधिकतम ${MAX_GALLERY_PHOTOS} फ़ोटो जोड़ी जा सकती हैं`
            : `Maximum ${MAX_GALLERY_PHOTOS} angle photos allowed`
      );
      return;
    }

    const filesToProcess = imageFiles.slice(0, remaining);
    setProductFormError('');
    setUploadingPhoto(true);
    try {
      const processed: string[] = [];
      for (let i = 0; i < filesToProcess.length; i++) {
        setUploadProgressText(`${i + 1}/${filesToProcess.length}`);
        const compressed = await optimizeGalleryImage(filesToProcess[i], 960, 122000);
        processed.push(compressed);
      }
      setProdImages((prev) => [...prev, ...processed].slice(0, MAX_GALLERY_PHOTOS));
    } catch {
      setProductFormError(
        language === 'ur'
          ? 'تصویر پروسیس کرنے میں خرابی'
          : language === 'hi'
            ? 'फ़ोटो प्रोसेस करने में त्रुटि'
            : 'Failed to process product photos'
      );
    } finally {
      setUploadingPhoto(false);
      setUploadProgressText('');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminRole) return;
    const numericPrice = Number(prodPrice);
    if (!prodName.trim() || Number.isNaN(numericPrice) || numericPrice < 0) {
      setProductFormError(
        language === 'ur'
          ? 'سامان کا نام اور درست قیمت درج کریں'
          : language === 'hi'
            ? 'सामान का नाम और सही कीमत दर्ज करें'
            : 'Please enter product name and valid price'
      );
      return;
    }

    // Validate variant drafts if any were added
    const sanitizedVariants: ShopProductVariant[] = [];
    for (let i = 0; i < prodVariants.length; i++) {
      const draft = prodVariants[i];
      const cleanColor = draft.colorName.trim();
      const cleanDesign = draft.designName.trim();
      if (!cleanColor && !cleanDesign) {
        setProductFormError(
          language === 'ur'
            ? `ڈیزائن/رنگ #${i + 1} کے لیے کم از کم رنگ یا ڈیزائن کا نام درج کریں`
            : language === 'hi'
              ? `डिज़ाइन/रंग #${i + 1} के लिए कम से कम रंग या डिज़ाइन का नाम लिखें`
              : `Please enter a color or design name for variant #${i + 1}`
        );
        return;
      }
      let variantPrice: number | undefined = undefined;
      if (draft.priceInput.trim() !== '') {
        const parsed = Number(draft.priceInput);
        if (Number.isNaN(parsed) || parsed < 0) {
          setProductFormError(
            language === 'ur'
              ? `ویریئنٹ #${i + 1} کی قیمت درست درج کریں`
              : language === 'hi'
                ? `वेरिएंट #${i + 1} की सही कीमत दर्ज करें`
                : `Please enter a valid price for variant #${i + 1}`
          );
          return;
        }
        variantPrice = Math.round(parsed);
      }

      const cleanVariantImages = draft.images.map((u) => u.trim()).filter(Boolean).slice(0, MAX_GALLERY_PHOTOS);
      const built: ShopProductVariant = {
        id: draft.id,
        colorName: cleanColor,
        colorHex: /^#[0-9a-fA-F]{6}$/.test(draft.colorHex) ? draft.colorHex : '#047857',
        inStock: draft.inStock,
        images: cleanVariantImages,
        photoCount: cleanVariantImages.length,
      };
      if (cleanDesign) built.designName = cleanDesign;
      if (variantPrice !== undefined) built.price = variantPrice;
      if (cleanVariantImages[0]) built.imageUrl = cleanVariantImages[0];
      sanitizedVariants.push(built);
    }

    setSavingProduct(true);
    setProductFormError('');
    try {
      const cleanMainImages = prodImages.map((u) => u.trim()).filter(Boolean).slice(0, MAX_GALLERY_PHOTOS);
      const numericMrp = prodOriginalPrice.trim() ? Number(prodOriginalPrice) : 0;
      const effectiveInStock =
        sanitizedVariants.length > 0
          ? sanitizedVariants.some((v) => v.inStock)
          : prodInStock;
      const payload = {
        name: prodName.trim(),
        category: prodCategory.trim() || 'General',
        description: prodDescription.trim(),
        price: Math.round(numericPrice),
        originalPrice: numericMrp > 0 ? Math.round(numericMrp) : 0,
        imageUrl: cleanMainImages[0] || '',
        images: cleanMainImages,
        photoCount: cleanMainImages.length,
        inStock: effectiveInStock,
        variants: sanitizedVariants,
      };
      if (editingProduct) {
        await updateShopProduct(editingProduct.id, payload);
      } else {
        await addShopProduct(payload);
      }
      setIsProductModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setProductFormError(
        msg ||
          (language === 'ur'
            ? 'محفوظ کرتے وقت خرابی پیش آئی'
            : language === 'hi'
              ? 'सेव करते समय त्रुटि हुई'
              : 'Failed to save product')
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: ShopProduct) => {
    if (!isAdminRole) return;
    const ok = window.confirm(
      language === 'ur'
        ? `کیا آپ "${product.name}" کو دکان سے ہٹانا چاہتے ہیں؟`
        : `Delete "${product.name}" from store?`
    );
    if (!ok) return;
    await deleteShopProduct(product.id);
    setCart((prev) => {
      const copy = { ...prev };
      let changed = false;
      for (const key of Object.keys(copy)) {
        if (key === product.id || key.startsWith(`${product.id}::`)) {
          delete copy[key];
          changed = true;
        }
      }
      return changed ? copy : prev;
    });
  };

  const handleApplyQuickPrice = async (product: ShopProduct, targetPrice: number) => {
    if (!isAdminRole || adjustingBusy) return;
    setAdjustingBusy(true);
    try {
      await adjustShopProductPrice(product.id, targetPrice, keepPreviousMrp);
      setAdjustingProductId(null);
    } finally {
      setAdjustingBusy(false);
    }
  };

  const handleCopyUpi = () => {
    if (!shopPaymentProfile.upiId) return;
    navigator.clipboard.writeText(shopPaymentProfile.upiId).catch(() => {});
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const upiDeepLink = useMemo(() => {
    const cleanUpi = shopPaymentProfile.upiId.trim();
    if (!cleanUpi) return '';
    return `upi://pay?pa=${encodeURIComponent(cleanUpi)}&pn=${encodeURIComponent(shopPaymentProfile.upiPayeeName || 'Jama Masjid Store')}&am=${totalCartAmount}&cu=INR`;
  }, [shopPaymentProfile.upiId, shopPaymentProfile.upiPayeeName, totalCartAmount]);

  const handlePaymentProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setCheckoutError(
        language === 'ur'
          ? 'براہ کرم پیمنٹ اسکرین شاٹ کی درست تصویر منتخب کریں'
          : language === 'hi'
            ? 'कृपया पेमेंट स्क्रीनशॉट की सही इमेज चुनें'
            : 'Please select a valid payment screenshot image'
      );
      return;
    }
    setCheckoutError('');
    setUploadingPaymentProof(true);
    try {
      const compressed = await optimizePaymentProofImage(file, 760, 115000);
      setPaymentProofUrl(compressed);
    } catch {
      setCheckoutError(
        language === 'hi'
          ? 'स्क्रीनशॉट प्रोसेस करने में त्रुटि हुई, दोबारा चुनें'
          : 'Failed to process payment screenshot. Please try again.'
      );
    } finally {
      setUploadingPaymentProof(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (placingOrder || uploadingPaymentProof) return;
    setCheckoutError('');

    if (cartItems.length === 0) {
      setCheckoutError(language === 'ur' ? 'کارٹ خالی ہے' : 'Your cart is empty');
      return;
    }
    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 5) {
      setCheckoutError(
        language === 'ur'
          ? 'اپنا نام اور درست موبائل نمبر درج کریں'
          : language === 'hi'
            ? 'अपना नाम और सही मोबाइल नंबर दर्ज करें'
            : 'Please enter your name and valid phone number'
      );
      return;
    }
    if (pincode.replace(/\D/g, '').length < 6 || !streetAddress.trim()) {
      setCheckoutError(
        language === 'ur'
          ? '6 ہندسوں کا پن کوڈ اور مکمل پتہ درج کریں'
          : language === 'hi'
            ? '6 अंकों का पिन कोड और पूरा पता दर्ज करें'
            : 'Please enter a 6-digit PIN code and street address'
      );
      return;
    }
    if (!isValidUtr || !hasPaymentProof) {
      setCheckoutError(
        language === 'ur'
          ? 'آرڈر کنفرم کرنے سے پہلے آن لائن UPI ادائیگی مکمل کریں اور 12 ہندسوں کا UTR و پیمنٹ اسکرین شاٹ اپلوڈ کریں۔'
          : language === 'hi'
            ? 'ऑर्डर कन्फर्म करने से पहले ऑनलाइन UPI पेमेंट करें और 12 अंकों का UTR नंबर व पेमेंट स्क्रीनशॉट अपलोड करें।'
            : 'Please complete online UPI payment first and provide both 12-digit UTR number and payment screenshot.'
      );
      return;
    }

    setPlacingOrder(true);
    const cleanPin = pincode.replace(/\D/g, '').slice(0, 6);
    const cleanUtr = upiRef.trim();
    const itemsSummaryText = cartItems
      .map((c) => {
        const label = c.variantLabel ? ` (${c.variantLabel})` : '';
        return `${c.product.name}${label} × ${c.quantity} = ₹${(c.unitPrice * c.quantity).toLocaleString('en-IN')}`;
      })
      .join(' | ');
    const fullLocationLine = [
      streetAddress.trim(),
      areaOrPostOffice.trim(),
      cityOrDistrict.trim(),
      stateName.trim(),
      `PIN: ${cleanPin}`,
    ]
      .filter(Boolean)
      .join(', ');

    // 1. Automatically send order + address to target email via FormSubmit AJAX
    let emailDelivered = false;
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetOrderEmail)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _captcha: 'false',
          _template: 'table',
          _subject: `[Jama Masjid Store] New Order ₹${totalCartAmount.toLocaleString('en-IN')} - ${customerName.trim()} (${cleanPin})`,
          customer_name: customerName.trim(),
          phone: customerPhone.trim(),
          pincode: cleanPin,
          area_post_office: areaOrPostOffice.trim() || 'N/A',
          district_city: cityOrDistrict.trim() || 'N/A',
          state: stateName.trim() || 'N/A',
          street_address: streetAddress.trim(),
          full_delivery_address: fullLocationLine,
          ordered_items: itemsSummaryText,
          total_amount: `INR ₹${totalCartAmount.toLocaleString('en-IN')}`,
          payment_method: 'UPI / QR (Verified Proof Uploaded)',
          upi_reference: cleanUtr,
          order_time: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          recipient: targetOrderEmail,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && (!json || json.success === true || json.success === 'true')) {
        emailDelivered = true;
      }
    } catch {
      emailDelivered = false;
    }

    // 2. Save to Firestore `shop_orders`
    try {
      const savedOrder = await placeShopOrder({
        customerName: customerName.trim(),
        phone: customerPhone.trim(),
        pincode: cleanPin,
        areaOrPostOffice: areaOrPostOffice.trim(),
        cityOrDistrict: cityOrDistrict.trim(),
        state: stateName.trim(),
        streetAddress: streetAddress.trim(),
        items: cartItems.map((c) => ({
          productId: c.product.id,
          name: c.product.name,
          price: c.unitPrice,
          quantity: c.quantity,
          ...(c.variant
            ? {
                variantId: c.variant.id,
                variantLabel: c.variantLabel,
                colorName: c.variant.colorName,
                colorHex: c.variant.colorHex,
                ...(c.variant.designName ? { designName: c.variant.designName } : {}),
              }
            : {}),
        })),
        totalAmount: totalCartAmount,
        paymentMethod: 'upi_qr',
        upiRef: cleanUtr,
        paymentProofUrl,
        targetEmail: targetOrderEmail,
        emailSent: emailDelivered,
      });

      // Auto-save order ID and phone on this device for instant My Orders & Tracking
      setMySavedOrderIds((prev) => {
        const next = [savedOrder.id, ...prev.filter((id) => id !== savedOrder.id)].slice(0, 40);
        try {
          localStorage.setItem('masjid_my_shop_order_ids', JSON.stringify(next));
        } catch {}
        return next;
      });
      const cleanPhone = customerPhone.trim();
      setMySavedPhone(cleanPhone);
      try {
        localStorage.setItem('masjid_my_shop_phone', cleanPhone);
      } catch {}

      setConfirmedOrder(savedOrder);
      setCart({});
      setUpiRef('');
      setPaymentProofUrl('');
    } catch {
      setCheckoutError(
        language === 'ur' ? 'آرڈر محفوظ کرتے وقت خرابی آئی، دوبارہ کوشش کریں' : 'Failed to save order. Please try again.'
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const pendingOrdersCount = useMemo(
    () => shopOrders.filter((o) => o.status === 'pending').length,
    [shopOrders]
  );

  const presetCategories = ['Islamic Books', 'Attar & Perfume', 'Tasbeeh & Topi', 'Masjid Needs', 'General'];

  const statusLabels: Record<ShopOrderStatus, { ur: string; hi: string; en: string; cls: string }> = {
    pending: { ur: 'نیا / زیر التواء', hi: 'पेंडिंग', en: 'Pending', cls: 'bg-amber-100 text-amber-900 border-amber-300' },
    confirmed: { ur: 'کنفرم', hi: 'कन्फ़र्म', en: 'Confirmed', cls: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    shipped: { ur: 'روانہ ہو چکا', hi: 'भेजा गया', en: 'Shipped', cls: 'bg-sky-100 text-sky-900 border-sky-300' },
    delivered: { ur: 'پہنچ گیا', hi: 'डिलीवर हुआ', en: 'Delivered', cls: 'bg-slate-200 text-slate-900 border-slate-300' },
    cancelled: { ur: 'منسوخ', hi: 'रद्द', en: 'Cancelled', cls: 'bg-rose-100 text-rose-900 border-rose-300' },
  };

  return (
    <div className="space-y-6">
      {/* Top Store Bar */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-800 text-white flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {language === 'ur'
                ? 'شاپنگ اسٹور'
                : language === 'hi'
                  ? 'शॉपिंग स्टोर'
                  : 'Shopping Store'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'ur'
                ? 'پن کوڈ سے آٹو لوکیشن، فوری UPI ادائیگی اور براہِ راست آرڈر ارسال'
                : language === 'hi'
                  ? 'पिन कोड से ऑटो लोकेशन, UPI भुगतान व सीधा ऑर्डर'
                  : 'Auto PIN-code location lookup with direct UPI checkout'}
            </p>
          </div>
        </div>

        {/* Store Primary Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Catalog Tab */}
          <button
            type="button"
            onClick={() => setStoreTab('catalog')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              storeTab === 'catalog'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {language === 'ur' ? 'دکان / سامان' : language === 'hi' ? 'दुकान / सामान' : 'Catalog'}
          </button>

          {/* Customer My Orders & Order Tracking Tab (Visible to everyone) */}
          <button
            type="button"
            onClick={() => setStoreTab('my_orders')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              storeTab === 'my_orders'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {language === 'ur'
                ? 'میرے آرڈرز / ٹریکنگ'
                : language === 'hi'
                  ? 'मेरे ऑर्डर / ट्रैकिंग'
                  : 'My Orders'}
            </span>
            {mySavedOrderIds.length > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-mono text-[11px] tabular-nums">
                {mySavedOrderIds.length}
              </span>
            )}
          </button>

          {isAdminRole ? (
            <>
              <button
                type="button"
                onClick={() => setStoreTab('orders')}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  storeTab === 'orders'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'ur'
                    ? 'ایڈمن آرڈرز'
                    : language === 'hi'
                      ? 'एडमिन ऑर्डर पोर्टल'
                      : 'Admin Orders'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-mono text-[11px] tabular-nums">
                  {pendingOrdersCount > 0 ? pendingOrdersCount : shopOrders.length}
                </span>
              </button>

              <button
                type="button"
                onClick={openAddProductModal}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{language === 'ur' ? 'نیا سامان اپلوڈ کریں' : language === 'hi' ? 'नया सामान जोड़ें' : 'Add Product'}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={openAdminLoginModal}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{language === 'ur' ? 'ایڈمن لاگ ان (اسٹور)' : language === 'hi' ? 'एडमिन लॉगिन (स्टोर)' : 'Store Admin'}</span>
            </button>
          )}

          {/* Customer Multi-Item Cart Button */}
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setCheckoutError('');
              setIsCartOpen(true);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <ShoppingCart className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{language === 'ur' ? 'کارٹ' : language === 'hi' ? 'कार्ट' : 'Cart'}</span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-mono text-[11px] tabular-nums">
              {totalCartCount}
            </span>
            {totalCartAmount > 0 && (
              <span className="hidden sm:inline font-mono tabular-nums text-emerald-300">
                ₹{totalCartAmount.toLocaleString('en-IN')}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Admin-Only Info Strip */}
      {isAdminRole && (
        <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-950">
          <div className="flex items-center gap-2 font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              {language === 'ur'
                ? 'ایڈمن موڈ فعال ہے — آپ فوٹو اپلوڈ، قیمت ایڈجسٹ اور آرڈرز مینیج کر سکتے ہیں۔'
                : language === 'hi'
                  ? 'एडमिन मोड सक्रिय है — आप फ़ोटो अपलोड, कीमत एडजस्ट और ऑर्डर मैनेज कर सकते हैं।'
                  : 'Store Admin active — upload photos, adjust prices & manage orders.'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-900">
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>{targetOrderEmail}</span>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 1: STORE CATALOG GRID                                             */}
      {/* ===================================================================== */}
      {storeTab === 'catalog' && (
        <div className="space-y-5">
          {/* Search + Category Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'ur'
                    ? 'سامان تلاش کریں...'
                    : language === 'hi'
                      ? 'सामान खोजें...'
                      : 'Search products...'
                }
                className="w-full min-h-[44px] bg-white border border-slate-200 rounded-xl ps-10 pe-4 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cat === 'ALL'
                    ? language === 'ur'
                      ? 'تمام سامان'
                      : language === 'hi'
                        ? 'सभी सामान'
                        : 'All'
                    : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Empty Catalog State */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
                <Package className="w-7 h-7" />
              </div>
              <h3 className="text-base font-black text-slate-900">
                {shopProducts.length === 0
                  ? language === 'ur'
                    ? 'اسٹور میں ابھی کوئی سامان شامل نہیں کیا گیا'
                    : language === 'hi'
                      ? 'स्टोर में अभी कोई सामान नहीं जोड़ा गया है'
                      : 'No products in the store yet'
                  : language === 'ur'
                    ? 'کوئی متعلقہ سامان نہیں ملا'
                    : 'No matching products found'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {isAdminRole
                  ? language === 'ur'
                    ? 'اوپر "نیا سامان اپلوڈ کریں" بٹن پر کلک کر کے فوٹو اور قیمت کے ساتھ سامان شامل کریں۔'
                    : 'Click "Add Product" above to upload product photos and set prices.'
                  : language === 'ur'
                    ? 'ایڈمن لاگ ان کر کے دکان کے سامان اور قیمتیں شامل کر سکتے ہیں۔'
                    : language === 'hi'
                      ? 'एडमिन लॉगिन करके दुकान के सामान और कीमतें जोड़ सकते हैं।'
                      : 'Admin can sign in to upload items, set prices, and manage stock.'}
              </p>
              {isAdminRole && shopProducts.length === 0 && (
                <button
                  type="button"
                  onClick={openAddProductModal}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'ur' ? 'پہلا سامان شامل کریں' : 'Upload First Product'}</span>
                </button>
              )}
            </div>
          ) : (
            /* Clean 3-column Product Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map((product) => {
                const variants = product.variants || [];
                const selectedVariantId = selectedVariantsByProduct[product.id];
                const activeVariant =
                  variants.length > 0
                    ? variants.find((v) => v.id === selectedVariantId) ||
                      variants.find((v) => v.inStock) ||
                      variants[0]
                    : undefined;
                const galleryImages = resolveProductGallery(product, activeVariant);
                const rawImgIdx = activeImageIndexByProduct[product.id] || 0;
                const imgIdx =
                  galleryImages.length > 0 ? Math.min(rawImgIdx, galleryImages.length - 1) : 0;
                const activeImage = galleryImages[imgIdx] || '';
                const activePrice =
                  activeVariant?.price !== undefined ? activeVariant.price : product.price;
                const activeInStock = activeVariant ? activeVariant.inStock : product.inStock;
                const activeCartKey = makeCartKey(product.id, activeVariant?.id);
                const qtyInCart = cart[activeCartKey] || 0;
                const otherVariantsQty =
                  variants.length > 1
                    ? variants.reduce((sum, v) => {
                        if (v.id === activeVariant?.id) return sum;
                        return sum + (cart[makeCartKey(product.id, v.id)] || 0);
                      }, 0)
                    : 0;
                const isAdjustOpen = adjustingProductId === product.id;

                const stepCardImage = (delta: number) => {
                  if (galleryImages.length <= 1) return;
                  setActiveImageIndexByProduct((prev) => ({
                    ...prev,
                    [product.id]:
                      ((prev[product.id] || 0) + delta + galleryImages.length) %
                      galleryImages.length,
                  }));
                };

                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    {/* Dominant Uniform 4:3 Multi-Image Carousel + Swipeable Thumbnails */}
                    <div>
                      <div
                        className={`relative group aspect-[4/3] w-full bg-slate-50 border-b border-slate-100 flex items-center justify-center overflow-hidden ${
                          activeImage ? 'cursor-zoom-in' : ''
                        }`}
                        onClick={() => {
                          if (!activeImage) return;
                          setLightboxState({
                            productId: product.id,
                            imageIndex: imgIdx,
                          });
                        }}
                        onTouchStart={(e) => {
                          if (galleryImages.length <= 1) return;
                          touchStartXRef.current[product.id] = e.touches[0]?.clientX ?? 0;
                        }}
                        onTouchEnd={(e) => {
                          if (galleryImages.length <= 1) return;
                          const startX = touchStartXRef.current[product.id];
                          const endX = e.changedTouches[0]?.clientX;
                          if (startX === undefined || endX === undefined) return;
                          const diff = endX - startX;
                          if (Math.abs(diff) >= 36) {
                            stepCardImage(diff < 0 ? 1 : -1);
                          }
                        }}
                      >
                        {activeImage ? (
                          <img
                            src={activeImage}
                            alt={
                              activeVariant
                                ? `${product.name} - ${formatVariantLabel(activeVariant)} (${imgIdx + 1}/${galleryImages.length})`
                                : `${product.name} (${imgIdx + 1}/${galleryImages.length})`
                            }
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-opacity duration-150 select-none"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-slate-300">
                            <ImageIcon className="w-10 h-10" />
                            <span className="text-[11px] font-bold text-slate-400">No Photo</span>
                          </div>
                        )}

                        {/* Subtle High-Res Lightbox Trigger */}
                        {activeImage && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightboxState({
                                productId: product.id,
                                imageIndex: imgIdx,
                              });
                            }}
                            aria-label="Open full-screen high-resolution zoom gallery"
                            title={
                              language === 'ur'
                                ? 'پوری اسکرین میں زوم کر کے دیکھیں'
                                : language === 'hi'
                                  ? 'फ़ुल-स्क्रीन हाई-रेज़ ज़ूम गैलरी'
                                  : 'Full-screen pinch & zoom gallery'
                            }
                            className="absolute top-2.5 end-2.5 w-8 h-8 rounded-lg bg-slate-900/60 hover:bg-slate-900/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Multi-Angle Prev/Next Arrows & Dots Scrim */}
                        {galleryImages.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                stepCardImage(-1);
                              }}
                              aria-label="Previous angle photo"
                              className="absolute start-2 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] rounded-full bg-slate-900/60 hover:bg-slate-900/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                stepCardImage(1);
                              }}
                              aria-label="Next angle photo"
                              className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] rounded-full bg-slate-900/60 hover:bg-slate-900/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>

                            <div
                              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent px-3 pb-2 pt-5 flex items-center justify-between gap-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center gap-1.5">
                                {galleryImages.map((_, dotIdx) => (
                                  <button
                                    key={dotIdx}
                                    type="button"
                                    aria-label={`View angle ${dotIdx + 1}`}
                                    onClick={() =>
                                      setActiveImageIndexByProduct((prev) => ({
                                        ...prev,
                                        [product.id]: dotIdx,
                                      }))
                                    }
                                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                      dotIdx === imgIdx
                                        ? 'w-5 bg-white'
                                        : 'w-1.5 bg-white/55 hover:bg-white/85'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-[10px] font-mono font-bold tabular-nums text-white/95">
                                {imgIdx + 1}/{galleryImages.length}
                              </span>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Swipeable Multi-Angle Thumbnail Rail */}
                      {galleryImages.length > 1 && (
                        <div
                          className="flex items-center gap-1.5 px-3 py-2 bg-slate-50/90 border-b border-slate-100 overflow-x-auto snap-x snap-mandatory"
                          aria-label="Swipeable product angle thumbnails"
                        >
                          {galleryImages.map((thumbUrl, thumbIdx) => {
                            const isThumbActive = thumbIdx === imgIdx;
                            return (
                              <button
                                key={`${product.id}-thumb-${thumbIdx}`}
                                type="button"
                                onClick={() => {
                                  if (isThumbActive) {
                                    setLightboxState({
                                      productId: product.id,
                                      imageIndex: thumbIdx,
                                    });
                                  } else {
                                    setActiveImageIndexByProduct((prev) => ({
                                      ...prev,
                                      [product.id]: thumbIdx,
                                    }));
                                  }
                                }}
                                aria-label={`Select angle ${thumbIdx + 1} of ${galleryImages.length}`}
                                aria-pressed={isThumbActive}
                                className={`relative w-14 h-11 rounded-lg overflow-hidden border-2 shrink-0 snap-start transition-all cursor-pointer bg-white ${
                                  isThumbActive
                                    ? 'border-emerald-600 ring-2 ring-emerald-600/20 opacity-100'
                                    : 'border-slate-200 opacity-75 hover:opacity-100 hover:border-slate-400'
                                }`}
                              >
                                <img
                                  src={thumbUrl}
                                  alt={`${product.name} thumbnail ${thumbIdx + 1}`}
                                  referrerPolicy="no-referrer"
                                  loading="lazy"
                                  className="w-full h-full object-cover select-none"
                                />
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Quiet Product Metadata */}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold uppercase tracking-wider text-slate-500 truncate">
                            {product.category}
                          </span>
                          <span
                            className={`font-bold shrink-0 ${
                              activeInStock ? 'text-emerald-700' : 'text-rose-600'
                            }`}
                          >
                            {activeInStock
                              ? language === 'ur'
                                ? 'موجود ہے'
                                : language === 'hi'
                                  ? 'उपलब्ध'
                                  : 'In Stock'
                              : language === 'ur'
                                ? 'ختم ہو گیا'
                                : language === 'hi'
                                  ? 'स्टॉक समाप्त'
                                  : 'Out of Stock'}
                          </span>
                        </div>

                        <h3 className="text-base font-black text-slate-900 leading-snug line-clamp-1">
                          {product.name}
                        </h3>

                        {product.description && (
                          <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                            {product.description}
                          </p>
                        )}

                        {/* Interactive Design & Color Variant Selector */}
                        {variants.length > 0 && activeVariant && (
                          <div className="pt-1 space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
                              <span className="truncate font-semibold flex items-center gap-1.5">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-slate-300 shrink-0"
                                  style={{ backgroundColor: activeVariant.colorHex }}
                                  aria-hidden="true"
                                />
                                <span className="truncate text-slate-800 font-bold">
                                  {formatVariantLabel(activeVariant)}
                                </span>
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono tabular-nums shrink-0">
                                {variants.length}{' '}
                                {language === 'ur'
                                  ? 'ڈیزائن'
                                  : language === 'hi'
                                    ? 'डिज़ाइन'
                                    : variants.length === 1
                                      ? 'option'
                                      : 'options'}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {variants.map((variant) => {
                                const isSelected = variant.id === activeVariant.id;
                                const vCartQty = cart[makeCartKey(product.id, variant.id)] || 0;
                                const label = formatVariantLabel(variant);
                                return (
                                  <button
                                    key={variant.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() => {
                                      setSelectedVariantsByProduct((prev) => ({
                                        ...prev,
                                        [product.id]: variant.id,
                                      }));
                                      setActiveImageIndexByProduct((prev) => ({
                                        ...prev,
                                        [product.id]: 0,
                                      }));
                                    }}
                                    title={
                                      variant.inStock
                                        ? label
                                        : `${label} (${language === 'hi' ? 'स्टॉक समाप्त' : 'Out of Stock'})`
                                    }
                                    className={`min-h-[34px] max-w-[160px] px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                                      isSelected
                                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950 ring-1 ring-emerald-600/30'
                                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                                    } ${!variant.inStock ? 'opacity-60' : ''}`}
                                  >
                                    <span
                                      className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                                      style={{ backgroundColor: variant.colorHex }}
                                      aria-hidden="true"
                                    />
                                    <span
                                      className={`truncate ${
                                        !variant.inStock ? 'line-through' : ''
                                      }`}
                                    >
                                      {label}
                                    </span>
                                    {vCartQty > 0 && (
                                      <span className="font-mono text-[10px] tabular-nums text-emerald-700 shrink-0">
                                        · {vCartQty}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="flex items-baseline gap-2 pt-1 tabular-nums">
                          <span className="text-lg font-black text-slate-900">
                            ₹{activePrice.toLocaleString('en-IN')}
                          </span>
                          {product.originalPrice && product.originalPrice > activePrice && (
                            <span className="text-xs font-bold text-slate-400 line-through">
                              ₹{product.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Area */}
                    <div className="px-4 pb-4 space-y-2.5">
                      {qtyInCart === 0 ? (
                        <button
                          type="button"
                          disabled={!activeInStock}
                          onClick={() => updateCartQty(activeCartKey, 1)}
                          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ShoppingCart className="w-4 h-4 shrink-0" />
                          <span>
                            {!activeInStock
                              ? language === 'ur'
                                ? 'اسٹاک ختم'
                                : language === 'hi'
                                  ? 'स्टॉक समाप्त'
                                  : 'Out of Stock'
                              : language === 'ur'
                                ? 'کارٹ میں شامل کریں'
                                : language === 'hi'
                                  ? 'कार्ट में जोड़ें'
                                  : 'Add to Cart'}
                          </span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => updateCartQty(activeCartKey, -1)}
                            className="w-10 h-10 rounded-lg bg-white border border-emerald-200 text-emerald-900 flex items-center justify-center hover:bg-emerald-100 cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="text-sm font-black font-mono tabular-nums text-emerald-950">
                            {qtyInCart}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(activeCartKey, 1)}
                            className="w-10 h-10 rounded-lg bg-emerald-700 text-white flex items-center justify-center hover:bg-emerald-800 cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {otherVariantsQty > 0 && (
                        <p className="text-[11px] font-semibold text-emerald-800 text-center tabular-nums">
                          {language === 'ur'
                            ? `اس سامان کے مزید ${otherVariantsQty} ڈیزائن/رنگ کارٹ میں موجود ہیں`
                            : language === 'hi'
                              ? `इस सामान के ${otherVariantsQty} अन्य डिज़ाइन/रंग भी कार्ट में हैं`
                              : `${otherVariantsQty} more design/color of this item in cart`}
                        </p>
                      )}

                      {/* Admin-Only Controls: Price Adjust, Photo/Edit, Stock Toggle, Delete */}
                      {isAdminRole && (
                        <div className="pt-2 border-t border-slate-100 space-y-2">
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (isAdjustOpen) {
                                  setAdjustingProductId(null);
                                } else {
                                  setAdjustingProductId(product.id);
                                  setQuickPriceInput(String(product.price));
                                }
                              }}
                              className="min-h-[38px] px-2 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-[11px] font-bold flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                              <span>{language === 'ur' ? 'قیمت' : 'Price'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditProductModal(product)}
                              className="min-h-[38px] px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5 shrink-0" />
                              <span>{language === 'ur' ? 'ایڈٹ' : 'Edit'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product)}
                              className="min-h-[38px] px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-bold flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{language === 'ur' ? 'حذف' : 'Del'}</span>
                            </button>
                          </div>

                          {/* Inline Quick Price Adjustment Panel */}
                          {isAdjustOpen && (
                            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2.5 animate-in fade-in">
                              <div className="flex items-center justify-between text-[11px] font-black text-amber-950">
                                <span>
                                  {language === 'ur' ? 'فوری قیمت ایڈجسٹمنٹ' : 'Quick Price Adjustment'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setAdjustingProductId(null)}
                                  className="text-slate-500 hover:text-slate-800 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="grid grid-cols-4 gap-1">
                                {[-10, -5, 5, 10].map((pct) => (
                                  <button
                                    key={pct}
                                    type="button"
                                    disabled={adjustingBusy}
                                    onClick={() =>
                                      void handleApplyQuickPrice(
                                        product,
                                        Math.max(1, Math.round(product.price * (1 + pct / 100)))
                                      )
                                    }
                                    className="py-1.5 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-[11px] font-mono font-bold text-slate-900 cursor-pointer"
                                  >
                                    {pct > 0 ? `+${pct}%` : `${pct}%`}
                                  </button>
                                ))}
                              </div>

                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min={0}
                                  value={quickPriceInput}
                                  onChange={(e) => setQuickPriceInput(e.target.value)}
                                  className="flex-1 min-w-0 bg-white border border-amber-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />
                                <button
                                  type="button"
                                  disabled={adjustingBusy || quickPriceInput === ''}
                                  onClick={() =>
                                    void handleApplyQuickPrice(product, Number(quickPriceInput))
                                  }
                                  className="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-black whitespace-nowrap cursor-pointer"
                                >
                                  {language === 'ur' ? 'سیٹ کریں' : 'Set ₹'}
                                </button>
                              </div>

                              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={keepPreviousMrp}
                                  onChange={(e) => setKeepPreviousMrp(e.target.checked)}
                                  className="rounded accent-amber-700"
                                />
                                <span>
                                  {language === 'ur'
                                    ? 'کم کرنے پر پرانی قیمت بطور MRP دکھائیں'
                                    : 'Keep old price as strikethrough MRP on discount'}
                                </span>
                              </label>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: CUSTOMER MY ORDERS & LIVE ORDER TRACKING                       */}
      {/* ===================================================================== */}
      {storeTab === 'my_orders' && (
        <MyOrdersTrackingTab
          orders={shopOrders}
          savedOrderIds={mySavedOrderIds}
          savedPhone={mySavedPhone}
          language={language}
          onCancelOrder={async (orderId, reason) => {
            await updateShopOrderDetails(orderId, {
              status: 'cancelled',
              cancelledBy: 'customer',
              cancelReason: reason,
              cancelledAt: new Date().toISOString(),
              refundStatus: 'pending',
            });
          }}
          onGoToCatalog={() => setStoreTab('catalog')}
        />
      )}

      {/* ===================================================================== */}
      {/* TAB 3: ADMIN-ONLY ORDERS PORTAL (PRINT/DOWNLOAD LABEL + REFUND UTR)   */}
      {/* ===================================================================== */}
      {storeTab === 'orders' && isAdminRole && (
        <SadarOrdersTab
          orders={shopOrders}
          language={language}
          storeName={shopPaymentProfile.upiPayeeName || settings.mosqueNameEnglish || 'Jama Masjid Store'}
          targetOrderEmail={targetOrderEmail}
          statusLabels={statusLabels}
          onUpdateStatus={updateShopOrderStatus}
          onUpdateOrderDetails={updateShopOrderDetails}
        />
      )}

      {/* ===================================================================== */}
      {/* SLIDE-OVER CART & UPI CHECKOUT DRAWER                                 */}
      {/* ===================================================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div className="fixed inset-y-0 end-0 max-w-full flex pl-6">
            <div className="w-screen max-w-lg bg-white shadow-2xl flex flex-col border-s border-slate-200 animate-in slide-in-from-right duration-200">
              {/* Drawer Header */}
              <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShoppingCart className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-black">
                      {confirmedOrder
                        ? language === 'ur'
                          ? 'آرڈر کی تصدیق'
                          : 'Order Confirmed'
                        : language === 'ur'
                          ? 'شاپنگ کارٹ و چیک آؤٹ'
                          : language === 'hi'
                            ? 'शॉपिंग कार्ट व चेकआउट'
                            : 'Shopping Cart & UPI Checkout'}
                    </h3>
                    {!confirmedOrder && (
                      <p className="text-[11px] text-slate-300 font-mono tabular-nums">
                        {totalCartCount} {language === 'ur' ? 'آئٹمز' : 'items'} · ₹
                        {totalCartAmount.toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 text-slate-400 hover:text-white rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {confirmedOrder ? (
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                      <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                      <h4 className="text-base font-black text-emerald-950">
                        {language === 'ur'
                          ? 'آپ کا آرڈر کامیابی سے درج ہو گیا!'
                          : language === 'hi'
                            ? 'आपका ऑर्डर सफलतापूर्वक दर्ज हो गया!'
                            : 'Your Order Has Been Placed!'}
                      </h4>
                      <p className="text-xs font-mono text-emerald-800">
                        Order ID: #{confirmedOrder.id.slice(-8)}
                      </p>
                      <p className="text-xs text-slate-600">
                        {confirmedOrder.emailSent
                          ? language === 'ur'
                            ? `آپ کا پتہ اور آرڈر تفصیل خودکار طور پر ${confirmedOrder.targetEmail} پر بھیج دی گئی ہے۔`
                            : `Your delivery address and order details were automatically emailed to ${confirmedOrder.targetEmail}.`
                          : language === 'ur'
                            ? `آرڈر سسٹم میں محفوظ ہو گیا ہے۔ اگر ایمیل نہ گئی ہو تو نیچے دیے بٹن سے فوری ایمیل بھیجیں۔`
                            : `Order saved in system. Use the button below if direct email backup is needed.`}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                      <p className="font-black text-slate-900">{confirmedOrder.customerName} ({confirmedOrder.phone})</p>
                      <p className="text-slate-600">
                        {confirmedOrder.streetAddress},{' '}
                        {[confirmedOrder.areaOrPostOffice, confirmedOrder.cityOrDistrict, confirmedOrder.state]
                          .filter(Boolean)
                          .join(', ')}{' '}
                        - <span className="font-mono font-bold">{confirmedOrder.pincode}</span>
                      </p>
                      <div className="pt-2 border-t border-slate-200 space-y-1.5">
                        {confirmedOrder.items.map((it, idx) => (
                          <div key={idx} className="flex items-start justify-between gap-2 font-bold text-slate-800">
                            <div className="min-w-0">
                              <span className="block">
                                {it.name} × {it.quantity}
                              </span>
                              {it.variantLabel && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                                  {it.colorHex && (
                                    <span
                                      className="w-2.5 h-2.5 rounded-full border border-slate-300 shrink-0"
                                      style={{ backgroundColor: it.colorHex }}
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span>{it.variantLabel}</span>
                                </span>
                              )}
                            </div>
                            <span className="font-mono tabular-nums shrink-0">
                              ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                        <div className="flex justify-between pt-1.5 border-t border-slate-200 text-sm font-black text-emerald-800">
                          <span>Total Paid (UPI/QR)</span>
                          <span className="font-mono tabular-nums">
                            ₹{confirmedOrder.totalAmount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {!confirmedOrder.emailSent && (
                      <a
                        href={`mailto:${encodeURIComponent(confirmedOrder.targetEmail || targetOrderEmail)}?subject=${encodeURIComponent(`New Order #${confirmedOrder.id.slice(-8)} - ${confirmedOrder.customerName}`)}&body=${encodeURIComponent(
                          `Customer: ${confirmedOrder.customerName}\nPhone: ${confirmedOrder.phone}\nAddress: ${confirmedOrder.streetAddress}, ${confirmedOrder.areaOrPostOffice || ''}, ${confirmedOrder.cityOrDistrict || ''}, ${confirmedOrder.state || ''} - ${confirmedOrder.pincode}\nTotal: ₹${confirmedOrder.totalAmount}\nUPI Ref: ${confirmedOrder.upiRef || 'N/A'}\nItems:\n${confirmedOrder.items.map((i) => `- ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''} x ${i.quantity} = ₹${i.price * i.quantity}`).join('\n')}`
                        )}`}
                        className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black flex items-center justify-center gap-2"
                      >
                        <Mail className="w-4 h-4" />
                        <span>{language === 'ur' ? 'ایمیل ایپ سے آرڈر بھیجیں' : 'Send via Email App'}</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedOrder(null);
                        setIsCartOpen(false);
                        setStoreTab('my_orders');
                      }}
                      className="w-full min-h-[46px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <Truck className="w-4 h-4" />
                      <span>
                        {language === 'ur'
                          ? 'اپنا آرڈر ٹریک کریں (My Orders)'
                          : language === 'hi'
                            ? 'अपना ऑर्डर ट्रैक करें (My Orders)'
                            : 'Track This Order (My Orders)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedOrder(null);
                        setIsCartOpen(false);
                      }}
                      className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer"
                    >
                      {language === 'ur' ? 'دکان پر واپس جائیں' : 'Back to Store'}
                    </button>
                  </div>
                ) : cartItems.length === 0 ? (
                  <div className="py-16 text-center space-y-3">
                    <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-sm font-black text-slate-700">
                      {language === 'ur' ? 'آپ کا کارٹ خالی ہے' : 'Your shopping cart is empty'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsCartOpen(false)}
                      className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-black cursor-pointer"
                    >
                      {language === 'ur' ? 'سامان دیکھیں' : 'Browse Products'}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePlaceOrder} className="space-y-5">
                    {/* 1. Cart Items List */}
                    <div className="space-y-2.5">
                      <span className="text-[11px] font-black uppercase text-slate-500 block">
                        {language === 'ur' ? 'منتخب سامان' : 'Selected Items'}
                      </span>
                      {cartItems.map(({ cartKey, product, variant, unitPrice, displayImage, variantLabel, quantity }) => (
                        <div
                          key={cartKey}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                              {displayImage ? (
                                <img
                                  src={displayImage}
                                  alt={variantLabel ? `${product.name} - ${variantLabel}` : product.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Package className="w-5 h-5 text-slate-300" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-black text-slate-900 truncate">{product.name}</p>
                              {variantLabel && (
                                <p className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5 truncate mt-0.5">
                                  {variant?.colorHex && (
                                    <span
                                      className="w-2.5 h-2.5 rounded-full border border-slate-300 shrink-0"
                                      style={{ backgroundColor: variant.colorHex }}
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="truncate">{variantLabel}</span>
                                </p>
                              )}
                              <p className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                                ₹{unitPrice.toLocaleString('en-IN')} × {quantity} ={' '}
                                <span className="font-bold text-slate-800">
                                  ₹{(unitPrice * quantity).toLocaleString('en-IN')}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateCartQty(cartKey, -1)}
                              className="w-8 h-8 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-slate-700 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-5 text-center text-xs font-mono font-black tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(cartKey, 1)}
                              className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}

                      <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                        <span className="text-xs font-black text-emerald-950">
                          {language === 'ur' ? 'کل رقم (قابلِ ادائیگی)' : 'Total Payable'}
                        </span>
                        <span className="text-lg font-black font-mono tabular-nums text-emerald-900">
                          ₹{totalCartAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {/* 2. Delivery Details + Automatic PIN Code Lookup */}
                    <div className="space-y-3 pt-2 border-t border-slate-200">
                      <span className="text-[11px] font-black uppercase text-slate-500 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                        <span>
                          {language === 'ur'
                            ? 'ڈلیوری پتہ و آٹو پن کوڈ لوکیشن'
                            : language === 'hi'
                              ? 'डिलीवरी पता व ऑटो पिन कोड लोकेशन'
                              : 'Delivery Address & PIN Auto-Lookup'}
                        </span>
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            {language === 'ur' ? 'مکمل نام *' : 'Full Name *'}
                          </label>
                          <div className="relative">
                            <User className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              required
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              className="w-full min-h-[42px] bg-slate-50 border border-slate-300 rounded-xl ps-9 pe-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            {language === 'ur' ? 'موبائل نمبر *' : 'Phone Number *'}
                          </label>
                          <div className="relative">
                            <Phone className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="tel"
                              required
                              value={customerPhone}
                              onChange={(e) => setCustomerPhone(e.target.value)}
                              placeholder="e.g. 9876543210"
                              className="w-full min-h-[42px] bg-slate-50 border border-slate-300 rounded-xl ps-9 pe-3 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* PIN Code Auto Location Input */}
                      <div>
                        <label className="block text-xs font-black text-slate-900 mb-1">
                          {language === 'ur'
                            ? '6 ہندسوں کا پن کوڈ (PIN Code) * — ڈالتے ہی لوکیشن خود آجائے گی'
                            : language === 'hi'
                              ? '6 अंकों का पिन कोड (PIN Code) * — डालते ही लोकेशन अपने आप आ जाएगी'
                              : '6-Digit PIN Code * (Auto-fills Location)'}
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            required
                            value={pincode}
                            onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="e.g. 244921"
                            className="w-full min-h-[44px] bg-white border-2 border-emerald-400 rounded-xl px-3.5 py-2 text-sm font-mono font-black tracking-widest tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                          {pinLookupStatus === 'loading' && (
                            <Loader2 className="w-4 h-4 text-emerald-700 animate-spin absolute end-3 top-1/2 -translate-y-1/2" />
                          )}
                        </div>
                        {pinLookupStatus === 'found' && (
                          <p className="text-[11px] font-bold text-emerald-700 mt-1 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {language === 'ur'
                                ? `لوکیشن مل گئی: ${cityOrDistrict}, ${stateName}`
                                : `Location detected: ${cityOrDistrict}, ${stateName}`}
                            </span>
                          </p>
                        )}
                        {(pinLookupStatus === 'not_found' || pinLookupStatus === 'error') && (
                          <p className="text-[11px] font-bold text-amber-700 mt-1">
                            {language === 'ur'
                              ? 'پن کوڈ آن لائن نہیں ملا — نیچے علاقہ و ضلع دستی درج کر دیں۔'
                              : 'PIN details unavailable — please type Area, District, and State below.'}
                          </p>
                        )}
                      </div>

                      {/* Auto-filled Area / Post Office + District + State */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            {language === 'ur' ? 'علاقہ / پوسٹ آفس' : 'Area / Post Office'}
                          </label>
                          {postOffices.length > 1 ? (
                            <select
                              value={areaOrPostOffice}
                              onChange={(e) => setAreaOrPostOffice(e.target.value)}
                              className="w-full min-h-[40px] bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 cursor-pointer"
                            >
                              {postOffices.map((po, i) => (
                                <option key={`${po.name}-${i}`} value={po.name}>
                                  {po.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={areaOrPostOffice}
                              onChange={(e) => setAreaOrPostOffice(e.target.value)}
                              className="w-full min-h-[40px] bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                            />
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            {language === 'ur' ? 'ضلع / شہر' : 'District / City'}
                          </label>
                          <input
                            type="text"
                            value={cityOrDistrict}
                            onChange={(e) => setCityOrDistrict(e.target.value)}
                            className="w-full min-h-[40px] bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            {language === 'ur' ? 'ریاست' : 'State'}
                          </label>
                          <input
                            type="text"
                            value={stateName}
                            onChange={(e) => setStateName(e.target.value)}
                            className="w-full min-h-[40px] bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          {language === 'ur' ? 'مکان نمبر، محلہ / گاؤں و پورا پتہ *' : 'House No, Street / Village Address *'}
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          placeholder={
                            language === 'ur'
                              ? 'مثلاً: محلہ انصاری، مکان نمبر 45، نزدیک جامع مسجد'
                              : 'House No., Street, Landmark...'
                          }
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    {/* 3. UPI / QR Payment Only */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                          <QrCode className="w-4 h-4 text-emerald-700" />
                          <span>
                            {language === 'ur' ? 'UPI / QR سے ادائیگی کریں' : 'Pay via UPI / QR Only'}
                          </span>
                        </span>
                        <span className="text-sm font-black font-mono tabular-nums text-emerald-800">
                          ₹{totalCartAmount.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-36 h-36 bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center shrink-0">
                          <img
                            src={checkoutQrUrl}
                            alt="Store UPI QR Code"
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <div className="flex-1 w-full space-y-2">
                          <p className="text-xs font-bold text-slate-800">
                            {shopPaymentProfile.upiPayeeName}
                          </p>
                          {shopPaymentProfile.upiId ? (
                            <div className="flex items-center gap-1.5">
                              <span className="flex-1 truncate px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 font-mono text-xs font-bold text-slate-900">
                                {shopPaymentProfile.upiId}
                              </span>
                              <button
                                type="button"
                                onClick={handleCopyUpi}
                                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                              >
                                {copiedUpi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                              </button>
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-500">
                              {language === 'ur'
                                ? 'اسکین کر کے ادائیگی مکمل کریں'
                                : 'Scan QR code with any UPI app to complete payment'}
                            </p>
                          )}

                          {upiDeepLink && (
                            <a
                              href={upiDeepLink}
                              className="inline-flex items-center justify-center gap-1.5 w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>{language === 'ur' ? 'UPI ایپ کھولیں' : 'Open UPI App'}</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Mandatory 12-Digit UPI UTR Number */}
                      <div className="pt-2 border-t border-slate-200 space-y-2.5">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="block text-[11px] font-black text-slate-800">
                              {language === 'ur'
                                ? '12 ہندسوں کا UPI UTR / ٹرانزیکشن نمبر *'
                                : language === 'hi'
                                  ? '12 अंकों का UPI UTR / ट्रांज़ैक्शन नंबर *'
                                  : '12-Digit UPI UTR / Transaction Number *'}
                            </label>
                            <span
                              className={`text-[10px] font-mono font-black tabular-nums ${
                                isValidUtr ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {upiRef.length}/12
                            </span>
                          </div>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={12}
                            required
                            value={upiRef}
                            onChange={(e) =>
                              setUpiRef(e.target.value.replace(/\D/g, '').slice(0, 12))
                            }
                            placeholder="e.g. 429100991234"
                            className={`w-full min-h-[42px] bg-white border-2 rounded-xl px-3 py-1.5 text-sm font-mono font-black tracking-widest tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
                              isValidUtr
                                ? 'border-emerald-500 focus:ring-emerald-500'
                                : 'border-slate-300 focus:ring-emerald-500'
                            }`}
                          />
                        </div>

                        {/* Mandatory Payment Screenshot Upload */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-[11px] font-black text-slate-800">
                              {language === 'ur'
                                ? 'پیمنٹ اسکرین شاٹ اپلوڈ کریں *'
                                : language === 'hi'
                                  ? 'पेमेंट स्क्रीनशॉट अपलोड करें *'
                                  : 'Upload Payment Screenshot *'}
                            </label>
                            {hasPaymentProof && (
                              <span className="text-[10px] font-black text-emerald-700 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Attached</span>
                              </span>
                            )}
                          </div>

                          {paymentProofUrl ? (
                            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white border-2 border-emerald-400">
                              <img
                                src={paymentProofUrl}
                                alt="Uploaded payment proof"
                                className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-black text-emerald-900">
                                  {language === 'hi'
                                    ? 'पेमेंट स्क्रीनशॉट जुड़ गया'
                                    : 'Payment Screenshot Attached'}
                                </p>
                                <div className="flex items-center gap-3 mt-1">
                                  <label className="text-[11px] font-bold text-slate-700 hover:underline cursor-pointer">
                                    <span>{language === 'hi' ? 'बदलें' : 'Replace'}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={handlePaymentProofUpload}
                                      className="hidden"
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => setPaymentProofUrl('')}
                                    className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                                  >
                                    {language === 'hi' ? 'हटाएं' : 'Remove'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <label className="flex items-center justify-center gap-2 w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-white text-slate-700 text-xs font-black cursor-pointer transition-colors">
                              {uploadingPaymentProof ? (
                                <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                              ) : (
                                <Upload className="w-4 h-4 text-emerald-700" />
                              )}
                              <span>
                                {uploadingPaymentProof
                                  ? language === 'hi'
                                    ? 'स्क्रीनशॉट प्रोसेस हो रहा है...'
                                    : 'Processing screenshot...'
                                  : language === 'ur'
                                    ? 'ادائیگی کا اسکرین شاٹ منتخب کریں'
                                    : language === 'hi'
                                      ? 'UPI पेमेंट का स्क्रीनशॉट चुनें'
                                      : 'Select UPI Payment Screenshot'}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingPaymentProof}
                                onChange={handlePaymentProofUpload}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>

                        {/* Payment Gate Readiness Checklist */}
                        <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
                          <span
                            className={`flex items-center gap-1 font-bold ${
                              isValidUtr ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                          >
                            {isValidUtr ? (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>
                              {language === 'hi' ? '12-अंक UTR नंबर' : '12-Digit UTR Number'}
                            </span>
                          </span>
                          <span
                            className={`flex items-center gap-1 font-bold ${
                              hasPaymentProof ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                          >
                            {hasPaymentProof ? (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>
                              {language === 'hi' ? 'पेमेंट स्क्रीनशॉट' : 'Payment Screenshot'}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {checkoutError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{checkoutError}</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <button
                        type="submit"
                        disabled={
                          placingOrder || uploadingPaymentProof || !isPaymentVerifiedForOrder
                        }
                        className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-colors"
                      >
                        {placingOrder ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : !isPaymentVerifiedForOrder ? (
                          <Lock className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        <span>
                          {placingOrder
                            ? language === 'ur'
                              ? 'آرڈر اور ایمیل ارسال ہو رہا ہے...'
                              : 'Submitting Order & Email...'
                            : !isPaymentVerifiedForOrder
                              ? language === 'ur'
                                ? 'کنفرم کرنے کے لیے پہلے UPI پیمنٹ پروف دیں'
                                : language === 'hi'
                                  ? 'कन्फर्म करने के लिए पहले UPI पेमेंट पूरा करें'
                                  : 'Complete Online Payment to Confirm'
                              : language === 'ur'
                                ? `آرڈر کنفرم کریں (₹${totalCartAmount.toLocaleString('en-IN')})`
                                : language === 'hi'
                                  ? `ऑर्डर कन्फर्म करें (₹${totalCartAmount.toLocaleString('en-IN')})`
                                  : `Confirm Order (₹${totalCartAmount.toLocaleString('en-IN')})`}
                        </span>
                      </button>
                      {!isPaymentVerifiedForOrder && (
                        <p className="text-[11px] font-bold text-center text-amber-800">
                          {language === 'ur'
                            ? '12 ہندسوں کا UTR نمبر اور پیمنٹ اسکرین شاٹ شامل کرتے ہی کنفرم بٹن فعال ہو جائے گا۔'
                            : language === 'hi'
                              ? '12 अंकों का UTR नंबर और पेमेंट स्क्रीनशॉट डालते ही Confirm बटन चालू हो जाएगा।'
                              : 'Enter your 12-digit UPI UTR & upload payment screenshot to unlock Confirm Order.'}
                        </p>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ADMIN-ONLY ADD / EDIT PRODUCT MODAL                                   */}
      {/* ===================================================================== */}
      {isProductModalOpen && isAdminRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base font-black text-slate-900">
                  {editingProduct
                    ? language === 'ur'
                      ? 'سامان و قیمت ایڈٹ کریں'
                      : 'Edit Product & Price'
                    : language === 'ur'
                      ? 'نیا سامان و فوٹو اپلوڈ کریں'
                      : 'Upload New Product'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              {/* Main Product Multi-Angle Photo Gallery (Batch Select up to 6) */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>
                        {language === 'ur'
                          ? 'سامان کی تصاویر (ہر اینگل سے)'
                          : language === 'hi'
                            ? 'सामान की फ़ोटो (हर एंगल से)'
                            : 'Product Photos (Multiple Angles)'}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-slate-500 tabular-nums">
                        ({prodImages.length}/{MAX_GALLERY_PHOTOS})
                      </span>
                    </span>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {language === 'ur'
                        ? 'گیلری سے ایک ساتھ کئی تصاویر منتخب کریں — پہلی تصویر کور فوٹو ہوگی۔'
                        : language === 'hi'
                          ? 'गैलरी से एक साथ कई फ़ोटो चुनें — पहली फ़ोटो कवर फ़ोटो बनेगी।'
                          : 'Select multiple angle photos at once — #1 is shown as the cover.'}
                    </p>
                  </div>

                  <label
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer whitespace-nowrap shrink-0 ${
                      prodImages.length >= MAX_GALLERY_PHOTOS || uploadingPhoto
                        ? 'opacity-50 pointer-events-none'
                        : ''
                    }`}
                  >
                    {uploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {uploadingPhoto
                        ? `${language === 'hi' ? 'प्रोसेसिंग' : 'Optimizing'} ${uploadProgressText}`
                        : language === 'ur'
                          ? 'متعدد فوٹو منتخب کریں'
                          : language === 'hi'
                            ? 'कई फ़ोटो चुनें'
                            : 'Select Photos'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={prodImages.length >= MAX_GALLERY_PHOTOS || uploadingPhoto}
                      onChange={handleProductPhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {prodImages.length === 0 ? (
                  <div className="py-5 px-4 rounded-xl border border-dashed border-slate-300 bg-white text-center text-[11px] font-bold text-slate-400">
                    {language === 'ur'
                      ? 'فرنٹ، بیک اور سائیڈ اینگل کی 6 تک تصاویر یہاں اپلوڈ کریں'
                      : language === 'hi'
                        ? 'फ़्रंट, बैक और साइड एंगल की अधिकतम 6 फ़ोटो यहाँ अपलोड करें'
                        : 'Upload up to 6 photos (front, back, side, close-up angles)'}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {prodImages.map((imgUrl, idx) => (
                      <div
                        key={`main-img-${idx}`}
                        className={`relative rounded-xl overflow-hidden border bg-white ${
                          idx === 0
                            ? 'border-emerald-600 ring-1 ring-emerald-600/30'
                            : 'border-slate-200'
                        }`}
                      >
                        <div className="aspect-square w-full bg-slate-100 overflow-hidden">
                          <img
                            src={imgUrl}
                            alt={`Angle ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {idx === 0 && (
                          <span className="absolute top-1 start-1 px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[9px] font-black">
                            #1 Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setProdImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Remove angle ${idx + 1}`}
                          className="absolute top-1 end-1 w-5 h-5 rounded-md bg-slate-900/75 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <div className="flex items-center justify-between bg-slate-50 border-t border-slate-200 px-1 py-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              setProdImages((prev) => moveArrayItem(prev, idx, idx - 1))
                            }
                            aria-label="Move left"
                            className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          {idx > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setProdImages((prev) => promoteArrayItem(prev, idx))
                              }
                              title="Set as Cover #1"
                              aria-label="Set as Cover #1"
                              className="p-0.5 text-amber-600 hover:text-amber-700 cursor-pointer"
                            >
                              <Star className="w-3 h-3" />
                            </button>
                          ) : (
                            <span className="text-[9px] font-mono font-bold text-emerald-700">
                              #1
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={idx === prodImages.length - 1}
                            onClick={() =>
                              setProdImages((prev) => moveArrayItem(prev, idx, idx + 1))
                            }
                            aria-label="Move right"
                            className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'سامان کا نام *' : 'Product Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full min-h-[42px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'کیٹیگری' : 'Category'}
                  </label>
                  <input
                    type="text"
                    list="shop-category-presets"
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full min-h-[42px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <datalist id="shop-category-presets">
                    {presetCategories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'ur' ? 'قیمت (₹) *' : 'Price (₹) *'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="w-full min-h-[42px] bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-black text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'ur' ? 'اصل MRP' : 'MRP (Opt)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={prodOriginalPrice}
                      onChange={(e) => setProdOriginalPrice(e.target.value)}
                      className="w-full min-h-[42px] bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'مختصر تفصیل' : 'Short Description'}
                </label>
                <textarea
                  rows={2}
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Designs & Colors (Multi-Variant Builder) */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <Palette className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>
                        {language === 'ur'
                          ? 'ڈیزائن اور رنگ (Variants)'
                          : language === 'hi'
                            ? 'अलग-अलग डिज़ाइन और रंग (Variants)'
                            : 'Designs & Colors (Variants)'}
                      </span>
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {language === 'ur'
                        ? 'ایک ہی سامان کے مختلف رنگ، ڈیزائن، الگ فوٹو اور اسٹاک یہاں شامل کریں۔'
                        : language === 'hi'
                          ? 'एक ही सामान के अलग-अलग डिज़ाइन, रंग, अलग फ़ोटो, स्टॉक व ऑप्शनल कीमत जोड़ें।'
                          : 'Add multiple designs and colors for this item with separate photos, stock, and optional price.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={prodVariants.length >= MAX_PRODUCT_VARIANTS}
                    onClick={handleAddVariantDraft}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {language === 'ur'
                        ? 'ڈیزائن / رنگ شامل کریں'
                        : language === 'hi'
                          ? 'डिज़ाइन / रंग जोड़ें'
                          : 'Add Design / Color'}
                    </span>
                    <span className="font-mono text-[10px] opacity-85 tabular-nums">
                      ({prodVariants.length}/{MAX_PRODUCT_VARIANTS})
                    </span>
                  </button>
                </div>

                {prodVariants.length > 0 && (
                  <div className="space-y-3">
                    {prodVariants.map((v, idx) => (
                      <div
                        key={v.id}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                          <div className="flex items-center gap-2 text-xs font-black text-slate-800">
                            <span
                              className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                              style={{ backgroundColor: v.colorHex }}
                              aria-hidden="true"
                            />
                            <span className="font-mono tabular-nums">#{idx + 1}</span>
                            <span className="truncate text-slate-600 font-bold">
                              {formatVariantLabel(v) ||
                                (language === 'hi' ? 'नया वेरिएंट' : 'New Variant')}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={v.inStock}
                                onChange={(e) =>
                                  handleUpdateVariantDraft(v.id, { inStock: e.target.checked })
                                }
                                className="w-3.5 h-3.5 rounded accent-emerald-700"
                              />
                              <span>
                                {language === 'ur'
                                  ? 'اسٹاک'
                                  : language === 'hi'
                                    ? 'उपलब्ध'
                                    : 'In Stock'}
                              </span>
                            </label>

                            <button
                              type="button"
                              onClick={() => handleRemoveVariantDraft(v.id)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 cursor-pointer"
                              aria-label={`Remove variant ${idx + 1}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {/* Variant Fields */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                                {language === 'ur'
                                  ? 'ڈیزائن کا نام'
                                  : language === 'hi'
                                    ? 'डिज़ाइन का नाम'
                                    : 'Design / Pattern'}
                              </label>
                              <input
                                type="text"
                                maxLength={60}
                                value={v.designName}
                                onChange={(e) =>
                                  handleUpdateVariantDraft(v.id, { designName: e.target.value })
                                }
                                placeholder="e.g. Floral, Plain"
                                className="w-full min-h-[38px] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                                {language === 'ur'
                                  ? 'رنگ کا نام'
                                  : language === 'hi'
                                    ? 'रंग का नाम'
                                    : 'Color Name'}
                              </label>
                              <input
                                type="text"
                                maxLength={40}
                                value={v.colorName}
                                onChange={(e) =>
                                  handleUpdateVariantDraft(v.id, { colorName: e.target.value })
                                }
                                placeholder="e.g. Emerald Green"
                                className="w-full min-h-[38px] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                                {language === 'ur'
                                  ? 'الگ قیمت (اختیاری)'
                                  : language === 'hi'
                                    ? 'अलग कीमत ₹ (ऑप्शनल)'
                                    : 'Custom Price ₹ (Opt)'}
                              </label>
                              <input
                                type="number"
                                min={0}
                                value={v.priceInput}
                                onChange={(e) =>
                                  handleUpdateVariantDraft(v.id, { priceInput: e.target.value })
                                }
                                placeholder={prodPrice ? `₹${prodPrice}` : 'Same as base'}
                                className="w-full min-h-[38px] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              />
                            </div>
                          </div>

                          {/* Quick Preset Color Swatches + Custom Color Picker */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-500 me-1">
                              {language === 'hi' ? 'रंग चुनें:' : 'Swatch:'}
                            </span>
                            {PRESET_VARIANT_COLORS.map((preset) => {
                              const active =
                                v.colorHex.toLowerCase() === preset.hex.toLowerCase();
                              return (
                                <button
                                  key={preset.hex}
                                  type="button"
                                  title={preset.name}
                                  onClick={() =>
                                    handleUpdateVariantDraft(v.id, {
                                      colorHex: preset.hex,
                                      ...(v.colorName.trim() === '' ||
                                      PRESET_VARIANT_COLORS.some(
                                        (p) => p.name.toLowerCase() === v.colorName.trim().toLowerCase()
                                      )
                                        ? { colorName: preset.name }
                                        : {}),
                                    })
                                  }
                                  className={`w-6 h-6 rounded-full border cursor-pointer transition-transform ${
                                    active
                                      ? 'ring-2 ring-emerald-600 ring-offset-1 border-slate-900 scale-110'
                                      : 'border-slate-300 hover:scale-105'
                                  }`}
                                  style={{ backgroundColor: preset.hex }}
                                  aria-label={`Select color ${preset.name}`}
                                />
                              );
                            })}
                            <label
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-300 text-[10px] font-bold text-slate-700 cursor-pointer ms-1"
                              title="Pick any custom color"
                            >
                              <input
                                type="color"
                                value={v.colorHex}
                                onChange={(e) =>
                                  handleUpdateVariantDraft(v.id, { colorHex: e.target.value })
                                }
                                className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                              />
                              <span className="font-mono uppercase">{v.colorHex}</span>
                            </label>
                          </div>

                          {/* Per-Variant Multi-Angle Photo Gallery (Batch Select up to 6) */}
                          <div className="pt-2 border-t border-slate-200/80 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                                <ImageIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                <span>
                                  {language === 'ur'
                                    ? 'اس ڈیزائن کی اینگل تصاویر'
                                    : language === 'hi'
                                      ? 'इस डिज़ाइन की अलग-अलग एंगल फ़ोटो'
                                      : 'Angle Photos for this Design'}
                                </span>
                                <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                                  ({v.images.length}/{MAX_GALLERY_PHOTOS})
                                </span>
                              </span>

                              <label
                                className={`inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black cursor-pointer whitespace-nowrap shrink-0 ${
                                  v.images.length >= MAX_GALLERY_PHOTOS || uploadingVariantId === v.id
                                    ? 'opacity-50 pointer-events-none'
                                    : ''
                                }`}
                              >
                                {uploadingVariantId === v.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Upload className="w-3 h-3" />
                                )}
                                <span>
                                  {uploadingVariantId === v.id
                                    ? `${uploadProgressText || '...'}`
                                    : language === 'ur'
                                      ? 'متعدد فوٹو شامل کریں'
                                      : language === 'hi'
                                        ? 'कई फ़ोटो जोड़ें'
                                        : 'Add Photos'}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  disabled={
                                    v.images.length >= MAX_GALLERY_PHOTOS ||
                                    uploadingVariantId === v.id
                                  }
                                  onChange={(e) => void handleVariantPhotoUpload(v.id, e)}
                                  className="hidden"
                                />
                              </label>
                            </div>

                            {v.images.length > 0 && (
                              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                {v.images.map((vImg, imgI) => (
                                  <div
                                    key={`${v.id}-img-${imgI}`}
                                    className={`relative rounded-lg overflow-hidden border bg-white ${
                                      imgI === 0
                                        ? 'border-emerald-600 ring-1 ring-emerald-600/30'
                                        : 'border-slate-200'
                                    }`}
                                  >
                                    <div className="aspect-square w-full bg-slate-100 overflow-hidden">
                                      <img
                                        src={vImg}
                                        alt={`Variant ${idx + 1} angle ${imgI + 1}`}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    {imgI === 0 && (
                                      <span className="absolute top-0.5 start-0.5 px-1 py-0.5 rounded bg-emerald-700 text-white text-[8px] font-black">
                                        #1
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateVariantDraft(v.id, {
                                          images: v.images.filter((_, i) => i !== imgI),
                                        })
                                      }
                                      aria-label={`Remove variant photo ${imgI + 1}`}
                                      className="absolute top-0.5 end-0.5 w-4 h-4 rounded bg-slate-900/75 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                                    >
                                      <X className="w-2.5 h-2.5" />
                                    </button>
                                    <div className="flex items-center justify-between bg-slate-50 border-t border-slate-200 px-0.5 py-0.5">
                                      <button
                                        type="button"
                                        disabled={imgI === 0}
                                        onClick={() =>
                                          handleUpdateVariantDraft(v.id, {
                                            images: moveArrayItem(v.images, imgI, imgI - 1),
                                          })
                                        }
                                        aria-label="Move photo left"
                                        className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                                      >
                                        <ChevronLeft className="w-3 h-3" />
                                      </button>
                                      {imgI > 0 ? (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleUpdateVariantDraft(v.id, {
                                              images: promoteArrayItem(v.images, imgI),
                                            })
                                          }
                                          title="Set as Cover #1"
                                          aria-label="Set as Cover #1"
                                          className="p-0.5 text-amber-600 hover:text-amber-700 cursor-pointer"
                                        >
                                          <Star className="w-2.5 h-2.5" />
                                        </button>
                                      ) : (
                                        <span className="text-[8px] font-mono font-bold text-emerald-700">
                                          Cover
                                        </span>
                                      )}
                                      <button
                                        type="button"
                                        disabled={imgI === v.images.length - 1}
                                        onClick={() =>
                                          handleUpdateVariantDraft(v.id, {
                                            images: moveArrayItem(v.images, imgI, imgI + 1),
                                          })
                                        }
                                        aria-label="Move photo right"
                                        className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                                      >
                                        <ChevronRight className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {prodVariants.length === 0 && (
                <label className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodInStock}
                    onChange={(e) => setProdInStock(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-700"
                  />
                  <span>{language === 'ur' ? 'اسٹاک میں دستیاب ہے (In Stock)' : 'Available in Stock'}</span>
                </label>
              )}

              {productFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                  {productFormError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  {language === 'ur' ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={savingProduct || uploadingPhoto || Boolean(uploadingVariantId)}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black flex items-center gap-2 cursor-pointer"
                >
                  {savingProduct && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {editingProduct
                      ? language === 'ur'
                        ? 'تبدیلیاں محفوظ کریں'
                        : 'Save Changes'
                      : language === 'ur'
                        ? 'دکان میں شامل کریں'
                        : 'Publish Product'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* FULL-SCREEN HIGH-RESOLUTION PINCH & ZOOM LIGHTBOX                     */}
      {/* ===================================================================== */}
      {lightboxState && (() => {
        const lbProduct = shopProducts.find((p) => p.id === lightboxState.productId);
        if (!lbProduct) return null;
        const lbVariants = lbProduct.variants || [];
        const lbSelectedId = selectedVariantsByProduct[lbProduct.id];
        const lbActiveVariant =
          lbVariants.length > 0
            ? lbVariants.find((v) => v.id === lbSelectedId) ||
              lbVariants.find((v) => v.inStock) ||
              lbVariants[0]
            : undefined;
        const lbImages = resolveProductGallery(lbProduct, lbActiveVariant);
        if (lbImages.length === 0) return null;
        const lbPrice =
          lbActiveVariant?.price !== undefined ? lbActiveVariant.price : lbProduct.price;
        const lbInStock = lbActiveVariant ? lbActiveVariant.inStock : lbProduct.inStock;
        const lbCartKey = makeCartKey(lbProduct.id, lbActiveVariant?.id);
        const lbQty = cart[lbCartKey] || 0;

        return (
          <ProductLightboxModal
            product={lbProduct}
            variants={lbVariants}
            activeVariant={lbActiveVariant}
            images={lbImages}
            activeIndex={lightboxState.imageIndex}
            price={lbPrice}
            inStock={lbInStock}
            qtyInCart={lbQty}
            language={language}
            onSelectIndex={(nextIdx) => {
              setLightboxState((prev) => (prev ? { ...prev, imageIndex: nextIdx } : null));
              setActiveImageIndexByProduct((prev) => ({
                ...prev,
                [lbProduct.id]: nextIdx,
              }));
            }}
            onSelectVariant={(variantId) => {
              setSelectedVariantsByProduct((prev) => ({
                ...prev,
                [lbProduct.id]: variantId,
              }));
              setActiveImageIndexByProduct((prev) => ({
                ...prev,
                [lbProduct.id]: 0,
              }));
              setLightboxState((prev) => (prev ? { ...prev, imageIndex: 0 } : null));
            }}
            onUpdateCartQty={(delta) => updateCartQty(lbCartKey, delta)}
            onClose={() => setLightboxState(null)}
          />
        );
      })()}

      {/* Dedicated Admin-Only Store Login Modal (Strictly Rejects Sadar & Khazanchi Credentials) */}
      {isAdminLoginOpen && (
        <div className="fixed inset-0 z-[115] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-600 text-white">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black">
                    {language === 'ur'
                      ? 'ایڈمن لاگ ان (شاپنگ اسٹور)'
                      : language === 'hi'
                        ? 'एडमिन लॉगिन (शॉपिंग स्टोर)'
                        : 'Store Admin Sign In'}
                  </h3>
                  <p className="text-xs text-slate-300">
                    {language === 'ur'
                      ? 'صرف ایڈمن کی آئی ڈی اور پاس ورڈ سے اسٹور ہینڈل کریں'
                      : language === 'hi'
                        ? 'केवल एडमिन आईडी व पासवर्ड से स्टोर संचालित करें'
                        : 'Restricted strictly to Admin ID & Password'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAdminLoginOpen(false)}
                aria-label="Close Store Admin Login"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStoreAdminLogin} className="p-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-semibold text-amber-950 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  {language === 'ur'
                    ? 'شاپنگ اسٹور صرف ایڈمن کے کنٹرول میں ہے۔ صدر یا خزانچی کی آئی ڈی یہاں استعمال نہیں کی جا سکتی۔'
                    : language === 'hi'
                      ? 'शॉपिंग स्टोर केवल एडमिन के नियंत्रण में है। सदर या ख़ज़ांची की आईडी यहाँ उपयोग नहीं की जा सकती।'
                      : 'Shopping Store management is strictly Admin-only. Sadar or Khazanchi credentials cannot unlock this section.'}
                </span>
              </div>

              {storeAdminError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm font-bold text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{storeAdminError}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  {language === 'ur' ? 'ایڈمن آئی ڈی *' : language === 'hi' ? 'एडमिन आईडी *' : 'Admin ID *'}
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  dir="ltr"
                  value={storeAdminId}
                  onChange={(e) => setStoreAdminId(e.target.value)}
                  placeholder="admin"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  {language === 'ur' ? 'ایڈمن پاس ورڈ *' : language === 'hi' ? 'एडमिन पासवर्ड *' : 'Admin Password *'}
                </label>
                <div className="relative" dir="ltr">
                  <input
                    type={showStoreAdminPass ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    dir="ltr"
                    value={storeAdminPass}
                    onChange={(e) => setStoreAdminPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[48px] ps-4 pe-14 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowStoreAdminPass((v) => !v)}
                    aria-label={showStoreAdminPass ? 'Hide password' : 'Show password'}
                    className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showStoreAdminPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdminLoginOpen(false)}
                  className="min-h-[46px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold cursor-pointer"
                >
                  {language === 'ur' ? 'منسوخ' : language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={storeAdminLoading}
                  className="min-h-[46px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-black flex items-center gap-2 cursor-pointer"
                >
                  {storeAdminLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <KeyRound className="w-4 h-4 text-amber-300" />
                  )}
                  <span>
                    {language === 'ur'
                      ? 'اسٹور ان لاک کریں'
                      : language === 'hi'
                        ? 'स्टोर अनलॉक करें'
                        : 'Unlock Store Admin'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
