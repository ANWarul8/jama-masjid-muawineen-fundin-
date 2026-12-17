import React, { useState, useEffect } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Currency, FolderType } from '../types';
import { db } from '../lib/firebase';
import { collection, getDocs, writeBatch } from 'firebase/firestore';
import { 
  Building2, 
  HeartHandshake,
  GraduationCap,
  Save, 
  Download, 
  Trash2, 
  AlertTriangle,
  CheckCircle2, 
  Loader2,
  Phone,
  MapPin,
  Coins,
  Globe,
  Lock,
  ShieldCheck,
  ShieldAlert,
  QrCode,
  Upload,
  Check,
  KeyRound,
  Eye,
  Settings as SettingsIcon,
  HelpCircle,
  RefreshCw,
  Send,
  ShoppingBag,
  Mail
} from 'lucide-react';
import { generateUpiQrDataUrl, optimizeQrImage, DEFAULT_MOSQUE_QR_URL } from '../lib/qrHelper';
import { KhazanchiLoginModal } from './KhazanchiLoginModal';
import { SadarSecurityModal } from './SadarSecurityModal';
import { markUpdateNonceAcceptedLocally } from '../hooks/useMandatoryAppUpdate';

export const SettingsView: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    language, 
    currency, 
    setCurrency, 
    isSadar,
    isAdminRole,
    canEditFolder,
    isMasjidKhazanchi,
    isMuawinKhazanchi,
    isMadrasaKhazanchi,
    isKhazanchi,
    logoutFolderKhazanchi,
    logoutSadar,
    muawineen,
    transactions,
    clearFolderTransactions
  } = useMosque();

  const canEditMasjid = canEditFolder('jama_masjid');
  const canEditMuawin = canEditFolder('muawineen');
  const canEditMadrasa = canEditFolder('madrasa_nizamia');
  const isAuthorized = canEditMasjid || canEditMuawin || canEditMadrasa;
  const activeKhazanchiCount = [isMasjidKhazanchi, isMuawinKhazanchi, isMadrasaKhazanchi].filter(Boolean).length;

  // Active folder tab:
  // - Single-folder Khazanchi locks to their own folder
  // - Sadar, multi-folder Khazanchi, or Public can browse folders
  const [activeFolderTab, setActiveFolderTab] = useState<'jama_masjid' | 'muawineen' | 'madrasa_nizamia' | 'general'>(() => {
    if (!isSadar && activeKhazanchiCount === 1) {
      if (isMadrasaKhazanchi) return 'madrasa_nizamia';
      if (isMuawinKhazanchi) return 'muawineen';
    }
    return 'jama_masjid';
  });

  // Login modals for unauthenticated users
  const [loginModalFolder, setLoginModalFolder] = useState<FolderType | null>(null);
  const [isSadarModalOpen, setIsSadarModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isSadar && activeKhazanchiCount === 1) {
      if (isMadrasaKhazanchi) setActiveFolderTab('madrasa_nizamia');
      else if (isMuawinKhazanchi) setActiveFolderTab('muawineen');
      else if (isMasjidKhazanchi) setActiveFolderTab('jama_masjid');
    }
  }, [isMasjidKhazanchi, isMuawinKhazanchi, isMadrasaKhazanchi, isSadar, activeKhazanchiCount]);

  // Form State separated by folder
  const [formData, setFormData] = useState({
    // Jama Masjid Folder Titles
    mosqueNameUrdu: settings.jamaMasjidTitleUrdu || settings.mosqueNameUrdu || 'جامع مسجد',
    mosqueNameHindi: settings.jamaMasjidTitleHindi || settings.mosqueNameHindi || 'जामा मस्जिद',
    mosqueNameEnglish: settings.jamaMasjidTitleEnglish || settings.mosqueNameEnglish || 'Jama Masjid',

    // Jama Masjid Dedicated Payment & QR
    jamaMasjidUpiId: settings.jamaMasjidUpiId || settings.upiId || '',
    jamaMasjidUpiPayeeName: settings.jamaMasjidUpiPayeeName || settings.upiPayeeName || 'Jama Masjid Fund',
    jamaMasjidQrCodeMode: (settings.jamaMasjidQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || (settings.qrCodeMode as any) || 'default',
    jamaMasjidCustomQrImageUrl: settings.jamaMasjidCustomQrImageUrl || settings.customQrImageUrl || '',

    // Muawineen Folder Titles
    muawineenTitleUrdu: settings.muawineenTitleUrdu || 'معاونین فنڈنگ',
    muawineenTitleHindi: settings.muawineenTitleHindi || 'मुआविनीन फंडिंग',
    muawineenTitleEnglish: settings.muawineenTitleEnglish || 'Muawineen Funding',

    // Muawineen Dedicated Payment & QR
    muawineenUpiId: settings.muawineenUpiId || '',
    muawineenUpiPayeeName: settings.muawineenUpiPayeeName || 'Muawineen Fund',
    muawineenQrCodeMode: (settings.muawineenQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || 'default',
    muawineenCustomQrImageUrl: settings.muawineenCustomQrImageUrl || '',

    // Madrasa Nizamia Folder Titles
    madrasaTitleUrdu: settings.madrasaTitleUrdu || 'مدرسہ نظامیہ اسعد العلوم ڈہرپور',
    madrasaTitleHindi: settings.madrasaTitleHindi || 'मदरसा निज़ामिया असअदुल उलूम डहरपुर',
    madrasaTitleEnglish: settings.madrasaTitleEnglish || 'Madrasa Nizamia Asad-ul-Uloom Daharpur',

    // Madrasa Dedicated Payment & QR
    madrasaUpiId: settings.madrasaUpiId || '',
    madrasaUpiPayeeName: settings.madrasaUpiPayeeName || 'Madrasa Nizamia Fund',
    madrasaQrCodeMode: (settings.madrasaQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || 'default',
    madrasaCustomQrImageUrl: settings.madrasaCustomQrImageUrl || '',

    // Placements
    showQrOnJamaMasjid: settings.showQrOnJamaMasjid !== false,
    showQrOnMuawineen: settings.showQrOnMuawineen !== false,
    showQrOnMadrasa: settings.showQrOnMadrasa !== false,
    showQrOnReceipts: settings.showQrOnReceipts !== false,

    // Shopping Store configuration (Sadar-managed)
    shopOrderEmail: settings.shopOrderEmail || 'jamamasjiddaharpur@gmail.com',
    shopUpiId: settings.shopUpiId || '',
    shopUpiPayeeName: settings.shopUpiPayeeName || 'Jama Masjid Store',
    shopQrCodeMode: (settings.shopQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || 'default',
    shopCustomQrImageUrl: settings.shopCustomQrImageUrl || '',

    // General committee details
    address: settings.address || '',
    phone: settings.phone || '',
    treasurerName: settings.treasurerName || 'خزانچی / Treasurer',
    presidentName: settings.presidentName || 'صدر / President',
  });

  useEffect(() => {
    setFormData({
      mosqueNameUrdu: settings.jamaMasjidTitleUrdu || settings.mosqueNameUrdu || 'جامع مسجد',
      mosqueNameHindi: settings.jamaMasjidTitleHindi || settings.mosqueNameHindi || 'जामा मस्जिद',
      mosqueNameEnglish: settings.jamaMasjidTitleEnglish || settings.mosqueNameEnglish || 'Jama Masjid',

      jamaMasjidUpiId: settings.jamaMasjidUpiId || settings.upiId || '',
      jamaMasjidUpiPayeeName: settings.jamaMasjidUpiPayeeName || settings.upiPayeeName || 'Jama Masjid Fund',
      jamaMasjidQrCodeMode: (settings.jamaMasjidQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || (settings.qrCodeMode as any) || 'default',
      jamaMasjidCustomQrImageUrl: settings.jamaMasjidCustomQrImageUrl || settings.customQrImageUrl || '',

      muawineenTitleUrdu: settings.muawineenTitleUrdu || 'معاونین فنڈنگ',
      muawineenTitleHindi: settings.muawineenTitleHindi || 'मुआविनीन फंडिंग',
      muawineenTitleEnglish: settings.muawineenTitleEnglish || 'Muawineen Funding',

      muawineenUpiId: settings.muawineenUpiId || '',
      muawineenUpiPayeeName: settings.muawineenUpiPayeeName || 'Muawineen Fund',
      muawineenQrCodeMode: (settings.muawineenQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || 'default',
      muawineenCustomQrImageUrl: settings.muawineenCustomQrImageUrl || '',

      madrasaTitleUrdu: settings.madrasaTitleUrdu || 'مدرسہ نظامیہ اسعد العلوم ڈہرپور',
      madrasaTitleHindi: settings.madrasaTitleHindi || 'मदरसा निज़ामिया असअदुल उलूम डहरपुर',
      madrasaTitleEnglish: settings.madrasaTitleEnglish || 'Madrasa Nizamia Asad-ul-Uloom Daharpur',

      madrasaUpiId: settings.madrasaUpiId || '',
      madrasaUpiPayeeName: settings.madrasaUpiPayeeName || 'Madrasa Nizamia Fund',
      madrasaQrCodeMode: (settings.madrasaQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || 'default',
      madrasaCustomQrImageUrl: settings.madrasaCustomQrImageUrl || '',

      showQrOnJamaMasjid: settings.showQrOnJamaMasjid !== false,
      showQrOnMuawineen: settings.showQrOnMuawineen !== false,
      showQrOnMadrasa: settings.showQrOnMadrasa !== false,
      showQrOnReceipts: settings.showQrOnReceipts !== false,

      shopOrderEmail: settings.shopOrderEmail || 'jamamasjiddaharpur@gmail.com',
      shopUpiId: settings.shopUpiId || '',
      shopUpiPayeeName: settings.shopUpiPayeeName || 'Jama Masjid Store',
      shopQrCodeMode: (settings.shopQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || 'default',
      shopCustomQrImageUrl: settings.shopCustomQrImageUrl || '',

      address: settings.address || '',
      phone: settings.phone || '',
      treasurerName: settings.treasurerName || 'خزانچی / Treasurer',
      presidentName: settings.presidentName || 'صدر / President',
    });
  }, [settings]);

  // Live QR Previews for all 3 folders independently
  const [previewMasjidQrUrl, setPreviewMasjidQrUrl] = useState<string>(DEFAULT_MOSQUE_QR_URL);
  const [previewMuawinQrUrl, setPreviewMuawinQrUrl] = useState<string>(DEFAULT_MOSQUE_QR_URL);
  const [previewMadrasaQrUrl, setPreviewMadrasaQrUrl] = useState<string>(DEFAULT_MOSQUE_QR_URL);
  const [previewShopQrUrl, setPreviewShopQrUrl] = useState<string>(DEFAULT_MOSQUE_QR_URL);

  useEffect(() => {
    let isCurrent = true;
    const computeShopPreview = async () => {
      if (formData.shopQrCodeMode === 'custom_image' && formData.shopCustomQrImageUrl) {
        if (isCurrent) setPreviewShopQrUrl(formData.shopCustomQrImageUrl);
      } else if (formData.shopQrCodeMode === 'auto_upi' && formData.shopUpiId.trim()) {
        const generated = await generateUpiQrDataUrl(formData.shopUpiId, formData.shopUpiPayeeName);
        if (isCurrent) setPreviewShopQrUrl(generated);
      } else {
        if (isCurrent) setPreviewShopQrUrl(DEFAULT_MOSQUE_QR_URL);
      }
    };
    computeShopPreview();
    return () => { isCurrent = false; };
  }, [formData.shopQrCodeMode, formData.shopUpiId, formData.shopUpiPayeeName, formData.shopCustomQrImageUrl]);

  useEffect(() => {
    let isCurrent = true;
    const computeMasjidPreview = async () => {
      if (formData.jamaMasjidQrCodeMode === 'custom_image' && formData.jamaMasjidCustomQrImageUrl) {
        if (isCurrent) setPreviewMasjidQrUrl(formData.jamaMasjidCustomQrImageUrl);
      } else if (formData.jamaMasjidQrCodeMode === 'auto_upi' && formData.jamaMasjidUpiId.trim()) {
        const generated = await generateUpiQrDataUrl(formData.jamaMasjidUpiId, formData.jamaMasjidUpiPayeeName);
        if (isCurrent) setPreviewMasjidQrUrl(generated);
      } else {
        if (isCurrent) setPreviewMasjidQrUrl(DEFAULT_MOSQUE_QR_URL);
      }
    };
    computeMasjidPreview();
    return () => { isCurrent = false; };
  }, [formData.jamaMasjidQrCodeMode, formData.jamaMasjidUpiId, formData.jamaMasjidUpiPayeeName, formData.jamaMasjidCustomQrImageUrl]);

  useEffect(() => {
    let isCurrent = true;
    const computeMuawinPreview = async () => {
      if (formData.muawineenQrCodeMode === 'custom_image' && formData.muawineenCustomQrImageUrl) {
        if (isCurrent) setPreviewMuawinQrUrl(formData.muawineenCustomQrImageUrl);
      } else if (formData.muawineenQrCodeMode === 'auto_upi' && formData.muawineenUpiId.trim()) {
        const generated = await generateUpiQrDataUrl(formData.muawineenUpiId, formData.muawineenUpiPayeeName);
        if (isCurrent) setPreviewMuawinQrUrl(generated);
      } else {
        if (isCurrent) setPreviewMuawinQrUrl(DEFAULT_MOSQUE_QR_URL);
      }
    };
    computeMuawinPreview();
    return () => { isCurrent = false; };
  }, [formData.muawineenQrCodeMode, formData.muawineenUpiId, formData.muawineenUpiPayeeName, formData.muawineenCustomQrImageUrl]);

  useEffect(() => {
    let isCurrent = true;
    const computeMadrasaPreview = async () => {
      if (formData.madrasaQrCodeMode === 'custom_image' && formData.madrasaCustomQrImageUrl) {
        if (isCurrent) setPreviewMadrasaQrUrl(formData.madrasaCustomQrImageUrl);
      } else if (formData.madrasaQrCodeMode === 'auto_upi' && formData.madrasaUpiId.trim()) {
        const generated = await generateUpiQrDataUrl(formData.madrasaUpiId, formData.madrasaUpiPayeeName);
        if (isCurrent) setPreviewMadrasaQrUrl(generated);
      } else {
        if (isCurrent) setPreviewMadrasaQrUrl(DEFAULT_MOSQUE_QR_URL);
      }
    };
    computeMadrasaPreview();
    return () => { isCurrent = false; };
  }, [formData.madrasaQrCodeMode, formData.madrasaUpiId, formData.madrasaUpiPayeeName, formData.madrasaCustomQrImageUrl]);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearSuccess, setClearSuccess] = useState(false);
  const [clearingMadrasa, setClearingMadrasa] = useState(false);
  const [madrasaClearedCount, setMadrasaClearedCount] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadingMasjidImage, setUploadingMasjidImage] = useState(false);
  const [uploadingMuawinImage, setUploadingMuawinImage] = useState(false);
  const [uploadingMadrasaImage, setUploadingMadrasaImage] = useState(false);
  const [uploadingShopImage, setUploadingShopImage] = useState(false);
  const [updateBroadcastNote, setUpdateBroadcastNote] = useState('');
  const [broadcastingUpdate, setBroadcastingUpdate] = useState(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  const madrasaEntryCount = transactions.filter(
    (tx) => tx.folder === 'madrasa_nizamia' || (!tx.folder && tx.category?.startsWith('cat_madrasa_'))
  ).length;

  const handleResetMadrasaEntries = async () => {
    if (!canEditMadrasa || clearingMadrasa) return;
    const confirmMsg = language === 'ur'
      ? `کیا آپ واقعی صرف "مدرسہ نظامیہ" فولڈر کے تمام ${madrasaEntryCount} آمد و خرچ اندراجات حذف کرنا چاہتے ہیں؟\n\nجامع مسجد، معاونین فنڈنگ اور مدرسہ کے عنوانات و UPI/QR سیٹنگز محفوظ رہیں گی۔`
      : language === 'hi'
        ? `क्या आप वाकई सिर्फ़ "मदरसा निज़ामिया" फ़ोल्डर की सभी ${madrasaEntryCount} आमद और ख़र्च प्रविष्टियां हटाना चाहते हैं?\n\nजामा मस्जिद, मुआविनीन और मदरसा के शीर्षक व UPI/QR सेटिंग्स सुरक्षित रहेंगी।`
        : `Delete all ${madrasaEntryCount} Income & Expense entries from Madrasa Nizamia only?\n\nJama Masjid, Muawineen Funding, and all Madrasa titles/UPI/QR settings will stay completely safe.`;

    if (!window.confirm(confirmMsg)) return;

    setClearingMadrasa(true);
    setMadrasaClearedCount(null);
    setErrorMessage('');
    try {
      const result = await clearFolderTransactions('madrasa_nizamia');
      if (result.success) {
        setMadrasaClearedCount(result.deletedCount);
        setTimeout(() => setMadrasaClearedCount(null), 6000);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(
        language === 'ur'
          ? 'مدرسہ اندراجات حذف کرتے وقت خرابی پیش آگئی'
          : language === 'hi'
            ? 'मदरसा प्रविष्टियां हटाने में त्रुटि हुई'
            : 'Failed to delete Madrasa entries'
      );
    } finally {
      setClearingMadrasa(false);
    }
  };

  const handleBroadcastMandatoryUpdate = async () => {
    if (!isAuthorized || broadcastingUpdate) return;
    setBroadcastingUpdate(true);
    setErrorMessage('');
    try {
      const nextNonce = `upd-${Date.now()}`;
      markUpdateNonceAcceptedLocally(nextNonce);
      await updateSettings({
        forceUpdateNonce: nextNonce,
        forceUpdateMessage: updateBroadcastNote.trim(),
        forceUpdateAt: new Date().toISOString(),
      });
      setUpdateBroadcastNote('');
      setBroadcastSuccess(true);
      setTimeout(() => setBroadcastSuccess(false), 4000);
    } catch (err) {
      console.error(err);
      setErrorMessage(
        language === 'ur' ? 'اپڈیٹ پیغام بھیجنے میں خرابی پیش آگئی' : 'Failed to push mandatory update'
      );
    } finally {
      setBroadcastingUpdate(false);
    }
  };

  // Upload handler for Jama Masjid QR
  const handleMasjidQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage(language === 'ur' ? 'صرف تصویر منتخب کریں' : 'Please upload an image file');
      return;
    }
    setErrorMessage('');
    setUploadingMasjidImage(true);
    try {
      const optimizedDataUrl = await optimizeQrImage(file, 380);
      setFormData(prev => ({
        ...prev,
        jamaMasjidCustomQrImageUrl: optimizedDataUrl,
        jamaMasjidQrCodeMode: 'custom_image'
      }));
    } catch (err) {
      console.error(err);
      setErrorMessage(language === 'ur' ? 'تصویر اپلوڈ میں خرابی' : 'Failed to process image');
    } finally {
      setUploadingMasjidImage(false);
    }
  };

  // Upload handler for Muawineen QR
  const handleMuawinQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage(language === 'ur' ? 'صرف تصویر منتخب کریں' : 'Please upload an image file');
      return;
    }
    setErrorMessage('');
    setUploadingMuawinImage(true);
    try {
      const optimizedDataUrl = await optimizeQrImage(file, 380);
      setFormData(prev => ({
        ...prev,
        muawineenCustomQrImageUrl: optimizedDataUrl,
        muawineenQrCodeMode: 'custom_image'
      }));
    } catch (err) {
      console.error(err);
      setErrorMessage(language === 'ur' ? 'تصویر اپلوڈ میں خرابی' : 'Failed to process image');
    } finally {
      setUploadingMuawinImage(false);
    }
  };

  // Upload handler for Madrasa QR
  const handleMadrasaQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage(language === 'ur' ? 'صرف تصویر منتخب کریں' : 'Please upload an image file');
      return;
    }
    setErrorMessage('');
    setUploadingMadrasaImage(true);
    try {
      const optimizedDataUrl = await optimizeQrImage(file, 380);
      setFormData(prev => ({
        ...prev,
        madrasaCustomQrImageUrl: optimizedDataUrl,
        madrasaQrCodeMode: 'custom_image'
      }));
    } catch (err) {
      console.error(err);
      setErrorMessage(language === 'ur' ? 'تصویر اپلوڈ میں خرابی' : 'Failed to process image');
    } finally {
      setUploadingMadrasaImage(false);
    }
  };

  // Upload handler for Shopping Store QR
  const handleShopQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage(language === 'ur' ? 'صرف تصویر منتخب کریں' : 'Please upload an image file');
      return;
    }
    setErrorMessage('');
    setUploadingShopImage(true);
    try {
      const optimizedDataUrl = await optimizeQrImage(file, 380);
      setFormData(prev => ({
        ...prev,
        shopCustomQrImageUrl: optimizedDataUrl,
        shopQrCodeMode: 'custom_image'
      }));
    } catch (err) {
      console.error(err);
      setErrorMessage(language === 'ur' ? 'تصویر اپلوڈ میں خرابی' : 'Failed to process image');
    } finally {
      setUploadingShopImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorized) {
      setErrorMessage(
        language === 'ur'
          ? 'ترتیبات میں تبدیلی کے لیے متعلقہ خزانچی یا صدر کا لاگ ان ہونا ضروری ہے!'
          : 'Please log in as the respective Treasurer or Sadar to save changes.'
      );
      return;
    }

    setSaving(true);
    setErrorMessage('');
    try {
      const updates: Partial<typeof settings> = {
        defaultCurrency: currency,
      };

      // If authorized for Jama Masjid
      if (canEditMasjid) {
        updates.mosqueNameUrdu = formData.mosqueNameUrdu.trim();
        updates.mosqueNameHindi = formData.mosqueNameHindi.trim();
        updates.mosqueNameEnglish = formData.mosqueNameEnglish.trim();
        updates.jamaMasjidTitleUrdu = formData.mosqueNameUrdu.trim();
        updates.jamaMasjidTitleHindi = formData.mosqueNameHindi.trim();
        updates.jamaMasjidTitleEnglish = formData.mosqueNameEnglish.trim();
        updates.jamaMasjidUpiId = formData.jamaMasjidUpiId.trim();
        updates.jamaMasjidUpiPayeeName = formData.jamaMasjidUpiPayeeName.trim();
        updates.jamaMasjidQrCodeMode = formData.jamaMasjidQrCodeMode;
        updates.jamaMasjidCustomQrImageUrl = formData.jamaMasjidCustomQrImageUrl;
        updates.showQrOnJamaMasjid = formData.showQrOnJamaMasjid;
        // Keep fallback in sync
        updates.upiId = formData.jamaMasjidUpiId.trim();
        updates.upiPayeeName = formData.jamaMasjidUpiPayeeName.trim();
        updates.qrCodeMode = formData.jamaMasjidQrCodeMode;
        updates.customQrImageUrl = formData.jamaMasjidCustomQrImageUrl;
      }

      // If authorized for Muawineen
      if (canEditMuawin) {
        updates.muawineenTitleUrdu = formData.muawineenTitleUrdu.trim();
        updates.muawineenTitleHindi = formData.muawineenTitleHindi.trim();
        updates.muawineenTitleEnglish = formData.muawineenTitleEnglish.trim();
        updates.muawineenUpiId = formData.muawineenUpiId.trim();
        updates.muawineenUpiPayeeName = formData.muawineenUpiPayeeName.trim();
        updates.muawineenQrCodeMode = formData.muawineenQrCodeMode;
        updates.muawineenCustomQrImageUrl = formData.muawineenCustomQrImageUrl;
        updates.showQrOnMuawineen = formData.showQrOnMuawineen;
      }

      // If authorized for Madrasa Nizamia
      if (canEditMadrasa) {
        updates.madrasaTitleUrdu = formData.madrasaTitleUrdu.trim();
        updates.madrasaTitleHindi = formData.madrasaTitleHindi.trim();
        updates.madrasaTitleEnglish = formData.madrasaTitleEnglish.trim();
        updates.madrasaUpiId = formData.madrasaUpiId.trim();
        updates.madrasaUpiPayeeName = formData.madrasaUpiPayeeName.trim();
        updates.madrasaQrCodeMode = formData.madrasaQrCodeMode;
        updates.madrasaCustomQrImageUrl = formData.madrasaCustomQrImageUrl;
        updates.showQrOnMadrasa = formData.showQrOnMadrasa;
      }

      // If Sadar, also save committee contacts, receipt placement & Shopping Store config
      if (isSadar) {
        updates.address = formData.address.trim();
        updates.phone = formData.phone.trim();
        updates.treasurerName = formData.treasurerName.trim();
        updates.presidentName = formData.presidentName.trim();
        updates.showQrOnReceipts = formData.showQrOnReceipts;
        updates.shopOrderEmail = formData.shopOrderEmail.trim() || 'jamamasjiddaharpur@gmail.com';
        updates.shopUpiId = formData.shopUpiId.trim();
        updates.shopUpiPayeeName = formData.shopUpiPayeeName.trim() || 'Jama Masjid Store';
        updates.shopQrCodeMode = formData.shopQrCodeMode;
        updates.shopCustomQrImageUrl = formData.shopCustomQrImageUrl;
      }

      await updateSettings(updates);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(
        language === 'ur' ? 'ترتیبات محفوظ کرتے وقت خرابی پیش آگئی' : 'Error saving settings'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadBackup = () => {
    const backupData = {
      settings,
      muawineen,
      transactions,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Hisab_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-emerald-700" />
            {language === 'ur' ? 'فولڈر ترتیبات، یو پی آئی اور کیو آر انتظام' : 'Folder Settings, UPI & QR Management'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {language === 'ur' 
              ? 'جامع مسجد، معاونین فنڈنگ اور مدرسہ نظامیہ کے الگ الگ عنوانات، الگ الگ UPI IDs اور الگ الگ QR Codes کا مکمل انتظام' 
              : 'Independent titles, separate UPI IDs, and distinct QR codes for Jama Masjid, Muawineen Funding, and Madrasa Nizamia'}
          </p>
        </div>

        {/* Current Role Badge */}
        <div className="flex items-center gap-2">
          {isSadar ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-purple-50 border border-purple-300 text-purple-900 text-xs font-bold shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>{language === 'ur' ? 'صدر لاگ ان (مکمل اختیارات)' : 'Sadar (Full Access)'}</span>
              <button
                type="button"
                onClick={logoutSadar}
                className="ms-1 text-purple-600 hover:text-purple-800 text-[10px] underline cursor-pointer"
              >
                {language === 'ur' ? 'لاگ آؤٹ' : 'Logout'}
              </button>
            </div>
          ) : isMasjidKhazanchi && activeKhazanchiCount === 1 ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold shadow-2xs">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span>{language === 'ur' ? 'جامع مسجد خزانچی لاگ ان' : 'Jama Masjid Treasurer'}</span>
              <button
                type="button"
                onClick={() => logoutFolderKhazanchi('jama_masjid')}
                className="ms-1 text-emerald-700 hover:text-emerald-900 text-[10px] underline cursor-pointer"
              >
                {language === 'ur' ? 'لاگ آؤٹ' : 'Logout'}
              </button>
            </div>
          ) : isMuawinKhazanchi && activeKhazanchiCount === 1 ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-50 border border-indigo-300 text-indigo-900 text-xs font-bold shadow-2xs">
              <HeartHandshake className="w-4 h-4 text-indigo-600" />
              <span>{language === 'ur' ? 'معاونین خزانچی لاگ ان' : 'Muawineen Treasurer'}</span>
              <button
                type="button"
                onClick={() => logoutFolderKhazanchi('muawineen')}
                className="ms-1 text-indigo-700 hover:text-indigo-900 text-[10px] underline cursor-pointer"
              >
                {language === 'ur' ? 'لاگ آؤٹ' : 'Logout'}
              </button>
            </div>
          ) : isMadrasaKhazanchi && activeKhazanchiCount === 1 ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold shadow-2xs">
              <GraduationCap className="w-4 h-4 text-amber-700" />
              <span>{language === 'ur' ? 'مدرسہ نظامیہ خزانچی لاگ ان' : 'Madrasa Treasurer'}</span>
              <button
                type="button"
                onClick={() => logoutFolderKhazanchi('madrasa_nizamia')}
                className="ms-1 text-amber-800 hover:text-amber-950 text-[10px] underline cursor-pointer"
              >
                {language === 'ur' ? 'لاگ آؤٹ' : 'Logout'}
              </button>
            </div>
          ) : activeKhazanchiCount > 1 ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{language === 'ur' ? 'متعدد فولڈر خزانچی لاگ ان' : 'Multi-Folder Treasurer'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold shadow-2xs">
              <Lock className="w-4 h-4 text-amber-600" />
              <span>{language === 'ur' ? 'عوامی موڈ (صرف پڑھنے کی حد تک)' : 'Public View-Only (Protected)'}</span>
            </div>
          )}
        </div>
      </div>

      {/* Role Protection Banner & Login Shortcut */}
      {!isAuthorized && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50 via-amber-50/70 to-emerald-50/50 border border-amber-300 text-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-black text-amber-950 text-sm">
                {language === 'ur' ? 'ترتیبات کا تحفظ (Role-Based Security)' : 'Settings Are Protected'}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'ur'
                  ? 'ہر فولڈر کا خزانچی صرف اپنے فولڈر کے کیو آر اور ترتیبات کو بدل سکتا ہے۔ صدر تمام فولڈرز کو بدل سکتا ہے۔'
                  : 'Each folder Treasurer manages only their own folder QR & settings. Sadar manages all folders.'}
              </p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setLoginModalFolder('jama_masjid')}
              className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{language === 'ur' ? 'جامع مسجد لاگ ان' : 'Masjid Login'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLoginModalFolder('muawineen')}
              className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>{language === 'ur' ? 'معاونین لاگ ان' : 'Muawin Login'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLoginModalFolder('madrasa_nizamia')}
              className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{language === 'ur' ? 'مدرسہ لاگ ان' : 'Madrasa Login'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSadarModalOpen(true)}
              className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{language === 'ur' ? 'صدر لاگ ان' : 'Sadar Login'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Folder Tab Switcher */}
      {(isSadar || !isAuthorized || activeKhazanchiCount > 1) && (
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/80 max-w-3xl">
          {(isSadar || !isAuthorized || isMasjidKhazanchi) && (
            <button
              type="button"
              onClick={() => setActiveFolderTab('jama_masjid')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeFolderTab === 'jama_masjid'
                  ? 'bg-white text-emerald-800 shadow-xs border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="truncate">{language === 'ur' ? '1. جامع مسجد' : '1. Jama Masjid'}</span>
            </button>
          )}

          {(isSadar || !isAuthorized || isMuawinKhazanchi) && (
            <button
              type="button"
              onClick={() => setActiveFolderTab('muawineen')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeFolderTab === 'muawineen'
                  ? 'bg-white text-indigo-800 shadow-xs border border-indigo-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HeartHandshake className="w-4 h-4 text-indigo-700 shrink-0" />
              <span className="truncate">{language === 'ur' ? '2. معاونین' : '2. Muawineen'}</span>
            </button>
          )}

          {(isSadar || !isAuthorized || isMadrasaKhazanchi) && (
            <button
              type="button"
              onClick={() => setActiveFolderTab('madrasa_nizamia')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeFolderTab === 'madrasa_nizamia'
                  ? 'bg-white text-amber-800 shadow-xs border border-amber-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="truncate">{language === 'ur' ? '3. مدرسہ نظامیہ' : '3. Madrasa'}</span>
            </button>
          )}

          {isSadar && (
            <button
              type="button"
              onClick={() => setActiveFolderTab('general')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeFolderTab === 'general'
                  ? 'bg-white text-purple-800 shadow-xs border border-purple-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <SettingsIcon className="w-4 h-4 text-purple-700 shrink-0" />
              <span className="truncate">{language === 'ur' ? '4. کمیٹی و ایڈمن' : '4. Committee'}</span>
            </button>
          )}
        </div>
      )}

      {/* Main Form Body */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Success / Error Alerts */}
        {success && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{language === 'ur' ? 'ترتیبات، یو پی آئی اور کیو آر کامیابی سے محفوظ ہو گئے!' : 'Settings, UPI and QR saved successfully!'}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* FOLDER 1: JAMA MASJID SETTINGS (Rendered if Masjid Khazanchi or Sadar/Tab 1) */}
        {/* ========================================================================= */}
        {((isMasjidKhazanchi && !isSadar && activeKhazanchiCount === 1) || (activeFolderTab === 'jama_masjid')) && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200/90 shadow-xs space-y-6 animate-in fade-in">
            
            {/* Header Badge */}
            <div className="flex items-center justify-between pb-3 border-b border-emerald-200/70">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-emerald-700 text-white shadow-xs">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    {language === 'ur' ? 'جامع مسجد: عنوانات، یو پی آئی اور کیو آر کوڈ' : 'Jama Masjid: Titles, UPI & QR Code'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {language === 'ur' 
                      ? 'یہ کیو آر کوڈ اور یو پی آئی آئی ڈی صرف جامع مسجد کی پی ڈی ایف رپورٹ اور رسیدوں پر ظاہر ہوگی' 
                      : 'This UPI ID and QR code will appear specifically on Jama Masjid PDF reports and receipts'}
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200">
                {language === 'ur' ? 'فولڈر 1: جامع مسجد' : 'Folder 1: Jama Masjid'}
              </span>
            </div>

            {/* 1. Titles for Jama Masjid */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                {language === 'ur' ? 'جامع مسجد عنوانات (3 زبانوں میں)' : 'Jama Masjid Titles'}
              </h3>
              
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  نام جامع مسجد (اردو) *
                </label>
                <input
                  type="text"
                  required
                  disabled={!canEditMasjid || saving}
                  value={formData.mosqueNameUrdu}
                  onChange={(e) => setFormData({ ...formData, mosqueNameUrdu: e.target.value })}
                  dir="rtl"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-nastaleeq disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    نام جامع مسجد (हिन्दी)
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMasjid || saving}
                    value={formData.mosqueNameHindi}
                    onChange={(e) => setFormData({ ...formData, mosqueNameHindi: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-hindi disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mosque Name (English)
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMasjid || saving}
                    value={formData.mosqueNameEnglish}
                    onChange={(e) => setFormData({ ...formData, mosqueNameEnglish: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                  />
                </div>
              </div>
            </div>

            {/* 2. Jama Masjid Dedicated UPI ID & Payee Name */}
            <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-200/90 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-emerald-700" />
                  {language === 'ur' ? 'جامع مسجد: یو پی آئی شناختی نمبر (Jama Masjid UPI ID)' : 'Jama Masjid UPI Payment Identifier'}
                </span>
                {formData.jamaMasjidUpiId && (
                  <span className="text-[10px] font-mono text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-300">
                    {formData.jamaMasjidUpiId}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-black text-slate-900 mb-1 flex items-center justify-between">
                    <span>{language === 'ur' ? 'جامع مسجد کی UPI ID (ادائیگی شناختی نمبر) *' : 'Jama Masjid UPI ID (VPA) *'}</span>
                    <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                      Bold / واضح بولڈ
                    </span>
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMasjid || saving}
                    placeholder="e.g. masjid@sbi ya 9876543210@paytm"
                    value={formData.jamaMasjidUpiId}
                    onChange={(e) => setFormData({ ...formData, jamaMasjidUpiId: e.target.value })}
                    className="w-full bg-white border-2 border-emerald-400 focus:border-emerald-600 rounded-xl px-4 py-3 text-sm sm:text-base font-mono font-black text-slate-900 tracking-wide focus:outline-none focus:ring-4 focus:ring-emerald-500/20 disabled:opacity-60 shadow-xs"
                  />
                  <p className="text-[10.5px] font-bold text-emerald-900 mt-1">
                    {language === 'ur' ? '📌 یہ UPI ID سب کو نظر آئے گی تاکہ وہ اسکین یا کاپی کر کے فنڈ بھیج سکیں۔' : 'Official payment ID visible to all donors'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'کھاتہ دار / مسجد کا نام (Payee Name)' : 'Account / Payee Name'}
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMasjid || saving}
                    placeholder="e.g. Jama Masjid Fund"
                    value={formData.jamaMasjidUpiPayeeName}
                    onChange={(e) => setFormData({ ...formData, jamaMasjidUpiPayeeName: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    {language === 'ur' ? 'بینک اکاؤنٹ میں درج مسجد کا نام' : 'Name registered with bank'}
                  </p>
                </div>
              </div>

              {/* QR Mode Switcher for Jama Masjid */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-black uppercase text-slate-700 block">
                  {language === 'ur' ? 'جامع مسجد کیو آر کوڈ موڈ:' : 'Select Jama Masjid QR Mode:'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={!canEditMasjid || saving}
                    onClick={() => setFormData({ ...formData, jamaMasjidQrCodeMode: 'auto_upi' })}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                      formData.jamaMasjidQrCodeMode === 'auto_upi'
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="block text-xs font-black">1. خودکار QR (Auto UPI)</span>
                    <span className={`text-[10px] block mt-0.5 ${formData.jamaMasjidQrCodeMode === 'auto_upi' ? 'text-emerald-100' : 'text-slate-400'}`}>
                      مسجد کی UPI ID سے لائیو بنائیں
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!canEditMasjid || saving}
                    onClick={() => setFormData({ ...formData, jamaMasjidQrCodeMode: 'custom_image' })}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                      formData.jamaMasjidQrCodeMode === 'custom_image'
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="block text-xs font-black">2. فوٹو اپلوڈ (Custom Photo)</span>
                    <span className={`text-[10px] block mt-0.5 ${formData.jamaMasjidQrCodeMode === 'custom_image' ? 'text-emerald-100' : 'text-slate-400'}`}>
                      مسجد کے کیو آر اسٹینڈ کی تصویر
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!canEditMasjid || saving}
                    onClick={() => setFormData({ ...formData, jamaMasjidQrCodeMode: 'default' })}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                      formData.jamaMasjidQrCodeMode === 'default'
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="block text-xs font-black">3. طے شدہ (Default QR)</span>
                    <span className={`text-[10px] block mt-0.5 ${formData.jamaMasjidQrCodeMode === 'default' ? 'text-emerald-100' : 'text-slate-400'}`}>
                      مسجد کا اصل کیو آر کوڈ
                    </span>
                  </button>
                </div>
              </div>

              {/* Custom Image Upload or Auto UPI Details & Live Preview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 items-start">
                <div className="md:col-span-2 space-y-3">
                  {formData.jamaMasjidQrCodeMode === 'custom_image' && (
                    <div className="bg-white p-4 rounded-xl border border-emerald-200 space-y-2">
                      <label className="block text-xs font-black text-slate-800 flex items-center justify-between">
                        <span>جامع مسجد کیو آر تصویر اپلوڈ کریں</span>
                        {formData.jamaMasjidCustomQrImageUrl && (
                          <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" /> تصویر منتخب شدہ ہے
                          </span>
                        )}
                      </label>
                      <div className="flex items-center gap-2">
                        <label className={`flex-1 py-2.5 px-3 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-900 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          !canEditMasjid || saving || uploadingMasjidImage ? 'opacity-50 pointer-events-none' : ''
                        }`}>
                          <Upload className="w-4 h-4 text-emerald-700" />
                          <span>{uploadingMasjidImage ? 'اپلوڈ ہو رہا ہے...' : 'تصویر منتخب کریں (Choose Image)'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={!canEditMasjid || saving || uploadingMasjidImage}
                            onChange={handleMasjidQrUpload}
                            className="hidden"
                          />
                        </label>
                        {formData.jamaMasjidCustomQrImageUrl && canEditMasjid && (
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, jamaMasjidCustomQrImageUrl: '' })}
                            className="p-2.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors"
                            title="تصویر ہٹائیں"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Placement toggle */}
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      disabled={!canEditMasjid || saving}
                      checked={formData.showQrOnJamaMasjid}
                      onChange={(e) => setFormData({ ...formData, showQrOnJamaMasjid: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 accent-emerald-600 cursor-pointer"
                    />
                    <span>جامع مسجد کی پی ڈی ایف رپورٹ پر کیو آر دکھائیں</span>
                  </label>
                </div>

                {/* Live Preview Card */}
                <div className="bg-white p-4 rounded-2xl border border-emerald-300 shadow-xs flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 mb-2">
                    جامع مسجد کیو آر
                  </span>
                  <div className="w-[100px] h-[100px] p-1 bg-white rounded-xl border border-slate-300 shadow-inner overflow-hidden flex items-center justify-center">
                    <img
                      src={previewMasjidQrUrl}
                      alt="جامع مسجد کیو آر"
                      className="w-full h-full object-contain rounded"
                    />
                  </div>
                  <span className="text-[10px] font-black text-emerald-950 mt-1.5 leading-none font-nastaleeq">
                    {formData.mosqueNameUrdu || 'جامع مسجد'}
                  </span>
                  {formData.jamaMasjidUpiId && (
                    <span className="text-xs sm:text-sm font-mono font-black text-emerald-950 mt-1.5 break-all px-2.5 py-1 bg-emerald-50 border border-emerald-300 rounded-lg shadow-2xs">
                      {formData.jamaMasjidUpiId}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Contact details for Jama Masjid */}
            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                پتہ اور رابطہ (Address & Contact)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">پتہ / مقام (Address)</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      disabled={!canEditMasjid || saving}
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="ڈہرپور / Daharpur"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">رابطہ نمبر / Phone</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      disabled={!canEditMasjid || saving}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="9876543210"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button for Jama Masjid */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              {!canEditMasjid && (
                <span className="text-xs text-amber-700 font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  صرف جامع مسجد خزانچی یا صدر ایڈٹ کر سکتے ہیں
                </span>
              )}
              <div className="ms-auto">
                <button
                  type="submit"
                  disabled={!canEditMasjid || saving || uploadingMasjidImage}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{canEditMasjid ? 'جامع مسجد ترتیبات محفوظ کریں' : 'ترمیم مقفل ہے'}</span>
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* FOLDER 2: MUAWINEEN FUNDING SETTINGS (Rendered if Muawin Khazanchi or Sadar/Tab 2) */}
        {/* ========================================================================= */}
        {((isMuawinKhazanchi && !isSadar && activeKhazanchiCount === 1) || (activeFolderTab === 'muawineen')) && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-indigo-200/90 shadow-xs space-y-6 animate-in fade-in">
            
            {/* Header Badge */}
            <div className="flex items-center justify-between pb-3 border-b border-indigo-200/70">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-indigo-700 text-white shadow-xs">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    {language === 'ur' ? 'معاونین فنڈنگ: عنوانات، یو پی آئی اور کیو آر کوڈ' : 'Muawineen Funding: Titles, UPI & QR Code'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {language === 'ur' 
                      ? 'یہ کیو آر کوڈ اور یو پی آئی آئی ڈی صرف معاونین فنڈنگ کی پی ڈی ایف رپورٹ اور رسیدوں پر ظاہر ہوگی' 
                      : 'This UPI ID and QR code will appear specifically on Muawineen Funding PDF reports and receipts'}
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-black uppercase text-indigo-800 bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200">
                {language === 'ur' ? 'فولڈر 2: معاونین فنڈنگ' : 'Folder 2: Muawineen Funding'}
              </span>
            </div>

            {/* 1. Titles for Muawineen */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                {language === 'ur' ? 'معاونین فنڈنگ عنوانات (3 زبانوں میں)' : 'Muawineen Funding Titles'}
              </h3>
              
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  نام معاونین فنڈنگ (اردو) *
                </label>
                <input
                  type="text"
                  required
                  disabled={!canEditMuawin || saving}
                  value={formData.muawineenTitleUrdu}
                  onChange={(e) => setFormData({ ...formData, muawineenTitleUrdu: e.target.value })}
                  dir="rtl"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-nastaleeq disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    نام معاونین فنڈنگ (हिन्दी)
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMuawin || saving}
                    value={formData.muawineenTitleHindi}
                    onChange={(e) => setFormData({ ...formData, muawineenTitleHindi: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-hindi disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Muawineen Title (English)
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMuawin || saving}
                    value={formData.muawineenTitleEnglish}
                    onChange={(e) => setFormData({ ...formData, muawineenTitleEnglish: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                  />
                </div>
              </div>
            </div>

            {/* 2. Muawineen Dedicated UPI ID & Payee Name */}
            <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-200/90 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-indigo-950 flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-indigo-700" />
                  {language === 'ur' ? 'معاونین فنڈنگ: یو پی آئی شناختی نمبر (Muawineen UPI ID)' : 'Muawineen UPI Payment Identifier'}
                </span>
                {formData.muawineenUpiId && (
                  <span className="text-[10px] font-mono text-indigo-800 bg-white px-2 py-0.5 rounded border border-indigo-300">
                    {formData.muawineenUpiId}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-black text-slate-900 mb-1 flex items-center justify-between">
                    <span>{language === 'ur' ? 'معاونین کی UPI ID (ادائیگی شناختی نمبر) *' : 'Muawineen UPI ID (VPA) *'}</span>
                    <span className="text-[10px] font-black uppercase text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded border border-indigo-300">
                      Bold / واضح بولڈ
                    </span>
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMuawin || saving}
                    placeholder="e.g. muawin@upi ya 9876543210@paytm"
                    value={formData.muawineenUpiId}
                    onChange={(e) => setFormData({ ...formData, muawineenUpiId: e.target.value })}
                    className="w-full bg-white border-2 border-indigo-400 focus:border-indigo-600 rounded-xl px-4 py-3 text-sm sm:text-base font-mono font-black text-slate-900 tracking-wide focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:opacity-60 shadow-xs"
                  />
                  <p className="text-[10.5px] font-bold text-indigo-900 mt-1">
                    {language === 'ur' ? '📌 یہ UPI ID سب کو نظر آئے گی تاکہ وہ اسکین یا کاپی کر کے فنڈ بھیج سکیں۔' : 'Official payment ID visible to all donors'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'کھاتہ دار کا نام (Payee Name)' : 'Account / Payee Name'}
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMuawin || saving}
                    placeholder="e.g. Muawineen Fund"
                    value={formData.muawineenUpiPayeeName}
                    onChange={(e) => setFormData({ ...formData, muawineenUpiPayeeName: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    {language === 'ur' ? 'بینک اکاؤنٹ میں درج نام' : 'Name registered with bank'}
                  </p>
                </div>
              </div>

              {/* QR Mode Switcher for Muawineen */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-black uppercase text-slate-700 block">
                  {language === 'ur' ? 'معاونین فنڈنگ کیو آر کوڈ موڈ:' : 'Select Muawineen QR Mode:'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={!canEditMuawin || saving}
                    onClick={() => setFormData({ ...formData, muawineenQrCodeMode: 'auto_upi' })}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                      formData.muawineenQrCodeMode === 'auto_upi'
                        ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="block text-xs font-black">1. خودکار QR (Auto UPI)</span>
                    <span className={`text-[10px] block mt-0.5 ${formData.muawineenQrCodeMode === 'auto_upi' ? 'text-indigo-100' : 'text-slate-400'}`}>
                      معاونین UPI ID سے لائیو بنائیں
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!canEditMuawin || saving}
                    onClick={() => setFormData({ ...formData, muawineenQrCodeMode: 'custom_image' })}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                      formData.muawineenQrCodeMode === 'custom_image'
                        ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="block text-xs font-black">2. فوٹو اپلوڈ (Custom Photo)</span>
                    <span className={`text-[10px] block mt-0.5 ${formData.muawineenQrCodeMode === 'custom_image' ? 'text-indigo-100' : 'text-slate-400'}`}>
                      معاونین اکاؤنٹ کے کیو آر کی تصویر
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!canEditMuawin || saving}
                    onClick={() => setFormData({ ...formData, muawineenQrCodeMode: 'default' })}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                      formData.muawineenQrCodeMode === 'default'
                        ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="block text-xs font-black">3. طے شدہ (Default QR)</span>
                    <span className={`text-[10px] block mt-0.5 ${formData.muawineenQrCodeMode === 'default' ? 'text-indigo-100' : 'text-slate-400'}`}>
                      معیاری کیو آر کوڈ
                    </span>
                  </button>
                </div>
              </div>

              {/* Custom Image Upload or Auto UPI Details & Live Preview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 items-start">
                <div className="md:col-span-2 space-y-3">
                  {formData.muawineenQrCodeMode === 'custom_image' && (
                    <div className="bg-white p-4 rounded-xl border border-indigo-200 space-y-2">
                      <label className="block text-xs font-black text-slate-800 flex items-center justify-between">
                        <span>معاونین کیو آر تصویر اپلوڈ کریں</span>
                        {formData.muawineenCustomQrImageUrl && (
                          <span className="text-[10px] text-indigo-700 font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" /> تصویر منتخب شدہ ہے
                          </span>
                        )}
                      </label>
                      <div className="flex items-center gap-2">
                        <label className={`flex-1 py-2.5 px-3 rounded-xl border border-dashed border-indigo-400 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-900 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          !canEditMuawin || saving || uploadingMuawinImage ? 'opacity-50 pointer-events-none' : ''
                        }`}>
                          <Upload className="w-4 h-4 text-indigo-700" />
                          <span>{uploadingMuawinImage ? 'اپلوڈ ہو رہا ہے...' : 'تصویر منتخب کریں (Choose Image)'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={!canEditMuawin || saving || uploadingMuawinImage}
                            onChange={handleMuawinQrUpload}
                            className="hidden"
                          />
                        </label>
                        {formData.muawineenCustomQrImageUrl && canEditMuawin && (
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, muawineenCustomQrImageUrl: '' })}
                            className="p-2.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors"
                            title="تصویر ہٹائیں"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Placement toggle */}
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      disabled={!canEditMuawin || saving}
                      checked={formData.showQrOnMuawineen}
                      onChange={(e) => setFormData({ ...formData, showQrOnMuawineen: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                    />
                    <span>معاونین فنڈنگ کی پی ڈی ایف رپورٹ پر کیو آر دکھائیں</span>
                  </label>
                </div>

                {/* Live Preview Card */}
                <div className="bg-white p-4 rounded-2xl border border-indigo-300 shadow-xs flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-800 mb-2">
                    معاونین کیو آر
                  </span>
                  <div className="w-[100px] h-[100px] p-1 bg-white rounded-xl border border-slate-300 shadow-inner overflow-hidden flex items-center justify-center">
                    <img
                      src={previewMuawinQrUrl}
                      alt="معاونین کیو آر"
                      className="w-full h-full object-contain rounded"
                    />
                  </div>
                  <span className="text-[10px] font-black text-indigo-950 mt-1.5 leading-none font-nastaleeq">
                    {formData.muawineenTitleUrdu || 'معاونین فنڈنگ'}
                  </span>
                  {formData.muawineenUpiId && (
                    <span className="text-xs sm:text-sm font-mono font-black text-indigo-950 mt-1.5 break-all px-2.5 py-1 bg-indigo-50 border border-indigo-300 rounded-lg shadow-2xs">
                      {formData.muawineenUpiId}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Save Button for Muawineen */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              {!canEditMuawin && (
                <span className="text-xs text-amber-700 font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  صرف معاونین خزانچی یا صدر ایڈٹ کر سکتے ہیں
                </span>
              )}
              <div className="ms-auto">
                <button
                  type="submit"
                  disabled={!canEditMuawin || saving || uploadingMuawinImage}
                  className="px-6 py-2.5 bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{canEditMuawin ? 'معاونین ترتیبات محفوظ کریں' : 'ترمیم مقفل ہے'}</span>
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* FOLDER 3: MADRASA NIZAMIA SETTINGS (Rendered if Madrasa Khazanchi or Tab 3) */}
        {/* ========================================================================= */}
        {((isMadrasaKhazanchi && !isSadar && activeKhazanchiCount === 1) || (activeFolderTab === 'madrasa_nizamia')) && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/90 shadow-xs space-y-6 animate-in fade-in">
            
            {/* Header Badge */}
            <div className="flex items-center justify-between pb-3 border-b border-amber-200/70">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-amber-700 text-white shadow-xs">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    {language === 'ur' ? 'مدرسہ نظامیہ اسعد العلوم ڈہرپور: عنوانات، یو پی آئی اور کیو آر کوڈ' : 'Madrasa Nizamia: Titles, UPI & QR Code'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {language === 'ur' 
                      ? 'یہ کیو آر کوڈ اور یو پی آئی آئی ڈی صرف مدرسہ نظامیہ کی پی ڈی ایف رپورٹ اور رسیدوں پر ظاہر ہوگی' 
                      : 'This UPI ID and QR code will appear specifically on Madrasa Nizamia PDF reports and receipts'}
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-black uppercase text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200">
                {language === 'ur' ? 'فولڈر 3: مدرسہ نظامیہ' : 'Folder 3: Madrasa Nizamia'}
              </span>
            </div>

            {/* 1. Titles for Madrasa */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                {language === 'ur' ? 'مدرسہ نظامیہ عنوانات (3 زبانوں میں)' : 'Madrasa Nizamia Titles'}
              </h3>
              
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  نام مدرسہ (اردو) *
                </label>
                <input
                  type="text"
                  required
                  disabled={!canEditMadrasa || saving}
                  value={formData.madrasaTitleUrdu}
                  onChange={(e) => setFormData({ ...formData, madrasaTitleUrdu: e.target.value })}
                  dir="rtl"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-nastaleeq disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    नाम मदरसा (हिन्दी)
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMadrasa || saving}
                    value={formData.madrasaTitleHindi}
                    onChange={(e) => setFormData({ ...formData, madrasaTitleHindi: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-hindi disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Madrasa Title (English)
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMadrasa || saving}
                    value={formData.madrasaTitleEnglish}
                    onChange={(e) => setFormData({ ...formData, madrasaTitleEnglish: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-60"
                  />
                </div>
              </div>
            </div>

            {/* 2. Madrasa Dedicated UPI ID & Payee Name */}
            <div className="p-5 bg-amber-50/50 rounded-2xl border border-amber-200/90 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-700" />
                  {language === 'ur' ? 'مدرسہ نظامیہ: یو پی آئی شناختی نمبر (Madrasa UPI ID)' : 'Madrasa UPI Payment Identifier'}
                </span>
                {formData.madrasaUpiId && (
                  <span className="text-[10px] font-mono text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-300">
                    {formData.madrasaUpiId}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-black text-slate-900 mb-1 flex items-center justify-between">
                    <span>{language === 'ur' ? 'مدرسہ کی UPI ID (ادائیگی شناختی نمبر) *' : 'Madrasa UPI ID (VPA) *'}</span>
                    <span className="text-[10px] font-black uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                      Bold / واضح بولڈ
                    </span>
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMadrasa || saving}
                    placeholder="e.g. madrasa@sbi ya 9876543210@paytm"
                    value={formData.madrasaUpiId}
                    onChange={(e) => setFormData({ ...formData, madrasaUpiId: e.target.value })}
                    className="w-full bg-white border-2 border-amber-400 focus:border-amber-600 rounded-xl px-4 py-3 text-sm sm:text-base font-mono font-black text-slate-900 tracking-wide focus:outline-none focus:ring-4 focus:ring-amber-500/20 disabled:opacity-60 shadow-xs"
                  />
                  <p className="text-[10.5px] font-bold text-amber-900 mt-1">
                    {language === 'ur' ? '📌 یہ UPI ID سب کو نظر آئے گی تاکہ وہ اسکین یا کاپی کر کے مدرسہ فنڈ بھیج سکیں۔' : 'Official payment ID visible to all donors'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'کھاتہ دار / مدرسہ کا نام (Payee Name)' : 'Account / Payee Name'}
                  </label>
                  <input
                    type="text"
                    disabled={!canEditMadrasa || saving}
                    placeholder="e.g. Madrasa Nizamia Fund"
                    value={formData.madrasaUpiPayeeName}
                    onChange={(e) => setFormData({ ...formData, madrasaUpiPayeeName: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-60"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    {language === 'ur' ? 'بینک اکاؤنٹ میں درج نام' : 'Name registered with bank'}
                  </p>
                </div>
              </div>

              {/* QR Mode Switcher for Madrasa */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-black uppercase text-slate-700 block">
                  {language === 'ur' ? 'مدرسہ نظامیہ کیو آر کوڈ موڈ:' : 'Select Madrasa QR Mode:'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={!canEditMadrasa || saving}
                    onClick={() => setFormData({ ...formData, madrasaQrCodeMode: 'auto_upi' })}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                      formData.madrasaQrCodeMode === 'auto_upi'
                        ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="block text-xs font-black">1. خودکار QR (Auto UPI)</span>
                    <span className={`text-[10px] block mt-0.5 ${formData.madrasaQrCodeMode === 'auto_upi' ? 'text-amber-100' : 'text-slate-400'}`}>
                      مدرسہ UPI ID سے لائیو بنائیں
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!canEditMadrasa || saving}
                    onClick={() => setFormData({ ...formData, madrasaQrCodeMode: 'custom_image' })}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                      formData.madrasaQrCodeMode === 'custom_image'
                        ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="block text-xs font-black">2. فوٹو اپلوڈ (Custom Photo)</span>
                    <span className={`text-[10px] block mt-0.5 ${formData.madrasaQrCodeMode === 'custom_image' ? 'text-amber-100' : 'text-slate-400'}`}>
                      مدرسہ اکاؤنٹ کے کیو آر کی تصویر
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!canEditMadrasa || saving}
                    onClick={() => setFormData({ ...formData, madrasaQrCodeMode: 'default' })}
                    className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                      formData.madrasaQrCodeMode === 'default'
                        ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="block text-xs font-black">3. طے شدہ (Default QR)</span>
                    <span className={`text-[10px] block mt-0.5 ${formData.madrasaQrCodeMode === 'default' ? 'text-amber-100' : 'text-slate-400'}`}>
                      معیاری کیو آر کوڈ
                    </span>
                  </button>
                </div>
              </div>

              {/* Custom Image Upload or Auto UPI Details & Live Preview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 items-start">
                <div className="md:col-span-2 space-y-3">
                  {formData.madrasaQrCodeMode === 'custom_image' && (
                    <div className="bg-white p-4 rounded-xl border border-amber-200 space-y-2">
                      <label className="block text-xs font-black text-slate-800 flex items-center justify-between">
                        <span>مدرسہ کیو آر تصویر اپلوڈ کریں</span>
                        {formData.madrasaCustomQrImageUrl && (
                          <span className="text-[10px] text-amber-700 font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" /> تصویر منتخب شدہ ہے
                          </span>
                        )}
                      </label>
                      <div className="flex items-center gap-2">
                        <label className={`flex-1 py-2.5 px-3 rounded-xl border border-dashed border-amber-400 bg-amber-50/50 hover:bg-amber-50 text-amber-900 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          !canEditMadrasa || saving || uploadingMadrasaImage ? 'opacity-50 pointer-events-none' : ''
                        }`}>
                          <Upload className="w-4 h-4 text-amber-700" />
                          <span>{uploadingMadrasaImage ? 'اپلوڈ ہو رہا ہے...' : 'تصویر منتخب کریں (Choose Image)'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={!canEditMadrasa || saving || uploadingMadrasaImage}
                            onChange={handleMadrasaQrUpload}
                            className="hidden"
                          />
                        </label>
                        {formData.madrasaCustomQrImageUrl && canEditMadrasa && (
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, madrasaCustomQrImageUrl: '' })}
                            className="p-2.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors"
                            title="تصویر ہٹائیں"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Placement toggle */}
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      disabled={!canEditMadrasa || saving}
                      checked={formData.showQrOnMadrasa}
                      onChange={(e) => setFormData({ ...formData, showQrOnMadrasa: e.target.checked })}
                      className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 accent-amber-600 cursor-pointer"
                    />
                    <span>مدرسہ نظامیہ کی پی ڈی ایف رپورٹ پر کیو آر دکھائیں</span>
                  </label>
                </div>

                {/* Live Preview Card */}
                <div className="bg-white p-4 rounded-2xl border border-amber-300 shadow-xs flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 mb-2">
                    مدرسہ کیو آر
                  </span>
                  <div className="w-[100px] h-[100px] p-1 bg-white rounded-xl border border-slate-300 shadow-inner overflow-hidden flex items-center justify-center">
                    <img
                      src={previewMadrasaQrUrl}
                      alt="مدرسہ کیو آر"
                      className="w-full h-full object-contain rounded"
                    />
                  </div>
                  <span className="text-[10px] font-black text-amber-950 mt-1.5 leading-none font-nastaleeq">
                    {formData.madrasaTitleUrdu || 'مدرسہ نظامیہ'}
                  </span>
                  {formData.madrasaUpiId && (
                    <span className="text-xs sm:text-sm font-mono font-black text-amber-950 mt-1.5 break-all px-2.5 py-1 bg-amber-50 border border-amber-300 rounded-lg shadow-2xs">
                      {formData.madrasaUpiId}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Save Button for Madrasa */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              {!canEditMadrasa && (
                <span className="text-xs text-amber-700 font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  صرف مدرسہ خزانچی یا صدر ایڈٹ کر سکتے ہیں
                </span>
              )}
              <div className="ms-auto">
                <button
                  type="submit"
                  disabled={!canEditMadrasa || saving || uploadingMadrasaImage}
                  className="px-6 py-2.5 bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{canEditMadrasa ? 'مدرسہ ترتیبات محفوظ کریں' : 'ترمیم مقفل ہے'}</span>
                </button>
              </div>
            </div>

            {/* Scoped Madrasa Entries Reset (Authorized: Madrasa Khazanchi & Sadar) */}
            <div className="pt-4 border-t border-amber-200/70">
              <div className="p-4 sm:p-5 bg-rose-50/70 rounded-2xl border border-rose-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-rose-950 font-black text-xs sm:text-sm">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>
                      {language === 'ur'
                        ? 'صرف مدرسہ نظامیہ اندراجات حذف کریں (Madrasa Entries Reset)'
                        : language === 'hi'
                          ? 'सिर्फ़ मदरसा निज़ामिया प्रविष्टियां हटाएं (Madrasa Entries Reset)'
                          : 'Reset Madrasa Nizamia Entries Only'}
                    </span>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-bold text-rose-900">
                    {madrasaEntryCount}{' '}
                    {language === 'ur' ? 'اندراجات' : language === 'hi' ? 'प्रविष्टियां' : 'entries'}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {language === 'ur'
                    ? 'اس سے صرف مدرسہ نظامیہ فولڈر کی تمام آمد و خرچ انٹریاں حذف ہوں گی۔ جامع مسجد، معاونین فنڈنگ، اور مدرسہ کے عنوانات، UPI ID اور QR کوڈ بالکل محفوظ رہیں گے۔'
                    : language === 'hi'
                      ? 'इससे केवल मदरसा निज़ामिया फ़ोल्डर की सभी आमद और ख़र्च प्रविष्टियां डिलीट होंगी। जामा मस्जिद, मुआविनीन और मदरसा के नाम, UPI ID व QR कोड सुरक्षित रहेंगे।'
                      : 'Permanently removes all Income & Expense entries from Madrasa Nizamia only. Jama Masjid, Muawineen Funding, and all Madrasa titles, UPI IDs, and QR settings remain untouched.'}
                </p>

                {madrasaClearedCount !== null && (
                  <div className="p-3 bg-emerald-100 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      {language === 'ur'
                        ? `مدرسہ نظامیہ کے ${madrasaClearedCount} اندراجات کامیابی کے ساتھ حذف ہو گئے!`
                        : language === 'hi'
                          ? `मदरसा निज़ामिया की ${madrasaClearedCount} प्रविष्टियां सफलतापूर्वक हटा दी गईं!`
                          : `${madrasaClearedCount} Madrasa entries deleted successfully!`}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {!canEditMadrasa ? (
                    <button
                      type="button"
                      onClick={() => setLoginModalFolder('madrasa_nizamia')}
                      className="px-4 py-2.5 min-h-[44px] bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5 text-amber-800" />
                      <span>
                        {language === 'ur'
                          ? 'حذف کرنے کے لیے مدرسہ خزانچی یا صدر لاگ ان کریں'
                          : language === 'hi'
                            ? 'हटाने के लिए मदरसा ख़ज़ांची या सदर लॉगिन करें'
                            : 'Login as Madrasa Treasurer or Sadar'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResetMadrasaEntries}
                      disabled={clearingMadrasa || saving || madrasaEntryCount === 0}
                      className="px-5 py-2.5 min-h-[44px] bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                    >
                      {clearingMadrasa ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      <span>
                        {clearingMadrasa
                          ? (language === 'ur' ? 'حذف ہو رہا ہے...' : language === 'hi' ? 'हटाया जा रहा है...' : 'Deleting...')
                          : madrasaEntryCount === 0
                            ? (language === 'ur' ? 'مدرسہ فولڈر پہلے سے خالی ہے (0)' : language === 'hi' ? 'मदरसा फ़ोल्डर पहले से खाली है (0)' : 'Madrasa Folder Already Empty (0)')
                            : (language === 'ur' ? `مدرسہ کی تمام ${madrasaEntryCount} انٹریاں حذف کریں` : language === 'hi' ? `मदरसा की सभी ${madrasaEntryCount} एंट्री डिलीट करें` : `Delete All ${madrasaEntryCount} Madrasa Entries`)}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* FOLDER 4: GENERAL COMMITTEE & DATA (Accessible to Sadar / Tab 4) */}
        {/* ========================================================================= */}
        {(isSadar || activeFolderTab === 'general') && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in">
            
            {/* Committee Details */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
                <ShieldCheck className="w-4 h-4 text-purple-700" />
                <span>کمیٹی عہدیداران (Committee Administrators)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    نام صدر (President Name)
                  </label>
                  <input
                    type="text"
                    disabled={!isSadar || saving}
                    value={formData.presidentName}
                    onChange={(e) => setFormData({ ...formData, presidentName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    نام خزانچی (Treasurer Name)
                  </label>
                  <input
                    type="text"
                    disabled={!isSadar || saving}
                    value={formData.treasurerName}
                    onChange={(e) => setFormData({ ...formData, treasurerName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Receipt QR Toggle */}
              <label className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100">
                <input
                  type="checkbox"
                  disabled={!isSadar || saving}
                  checked={formData.showQrOnReceipts}
                  onChange={(e) => setFormData({ ...formData, showQrOnReceipts: e.target.checked })}
                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 accent-purple-600 cursor-pointer"
                />
                <span>رسیدوں اور واؤچر پر کیو آر کوڈ دکھائیں (Show QR on Receipts)</span>
              </label>

              {isSadar && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>کمیٹی ترتیبات محفوظ کریں</span>
                  </button>
                </div>
              )}
            </div>

            {/* Currency & Backup Tools (Language selection is exclusively on the Accounting Login screen) */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-700" />
                {language === 'ur' ? 'کرنسی اور بیک اپ' : language === 'hi' ? 'करेंसी और बैकअप' : 'Currency & Backup'}
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">کرنسی (Currency)</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="INR">INR (₹ - بھارتی روپیہ)</option>
                  <option value="PKR">PKR (Rs - پاکستانی روپیہ)</option>
                  <option value="SAR">SAR (ر.س - سعودی ریال)</option>
                  <option value="AED">AED (د.إ - اماراتی درہم)</option>
                  <option value="USD">USD ($ - امریکی ڈالر)</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-700" />
                  <span>مکمل ڈیٹا بیک اپ ڈاؤن لوڈ (JSON)</span>
                </button>
              </div>
            </div>

          </div>
        )}

        {/* Shopping Store Email & UPI/QR Settings (Sadar-Managed) */}
        {(isSadar || activeFolderTab === 'general') && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200/90 shadow-xs space-y-5 animate-in fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-emerald-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-emerald-800 text-white shadow-xs">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {language === 'ur'
                      ? 'شاپنگ اسٹور: آرڈر ایمیل و UPI/QR ترتیبات (صرف صدر)'
                      : language === 'hi'
                        ? 'शॉपिंग स्टोर: ऑर्डर ईमेल व UPI/QR सेटिंग्स (केवल सदर)'
                        : 'Shopping Store: Order Email & UPI/QR Settings (Sadar)'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'ur'
                      ? 'گاہک کے خریدے گئے سامان کا پتہ خودکار اس ایمیل آئی ڈی پر جائے گا'
                      : 'Customer delivery addresses and order receipts are automatically sent to this email'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div>
                  <label className="block text-xs font-black text-slate-800 mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-emerald-700" />
                    <span>
                      {language === 'ur'
                        ? 'آرڈر وصول کرنے والی ایمیل آئی ڈی (Order Notification Email) *'
                        : 'Order Notification Email *'}
                    </span>
                  </label>
                  <input
                    type="email"
                    disabled={!isSadar || saving}
                    value={formData.shopOrderEmail}
                    onChange={(e) => setFormData({ ...formData, shopOrderEmail: e.target.value })}
                    placeholder="jamamasjiddaharpur@gmail.com"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'ur' ? 'اسٹور UPI ID (خالی ہو تو جامع مسجد UPI چلے گی)' : 'Store UPI ID (Optional override)'}
                    </label>
                    <input
                      type="text"
                      disabled={!isSadar || saving}
                      value={formData.shopUpiId}
                      onChange={(e) => setFormData({ ...formData, shopUpiId: e.target.value })}
                      placeholder="e.g. masjidstore@sbi"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'ur' ? 'اسٹور / وصول کنندہ کا نام' : 'Store Payee Name'}
                    </label>
                    <input
                      type="text"
                      disabled={!isSadar || saving}
                      value={formData.shopUpiPayeeName}
                      onChange={(e) => setFormData({ ...formData, shopUpiPayeeName: e.target.value })}
                      placeholder="Jama Masjid Store"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={!isSadar || saving}
                    onClick={() => setFormData({ ...formData, shopQrCodeMode: 'auto_upi' })}
                    className={`p-2.5 rounded-xl border text-start text-xs font-black cursor-pointer ${
                      formData.shopQrCodeMode === 'auto_upi'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    1. Auto UPI QR
                  </button>
                  <button
                    type="button"
                    disabled={!isSadar || saving}
                    onClick={() => setFormData({ ...formData, shopQrCodeMode: 'custom_image' })}
                    className={`p-2.5 rounded-xl border text-start text-xs font-black cursor-pointer ${
                      formData.shopQrCodeMode === 'custom_image'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    2. Custom Photo QR
                  </button>
                  <button
                    type="button"
                    disabled={!isSadar || saving}
                    onClick={() => setFormData({ ...formData, shopQrCodeMode: 'default' })}
                    className={`p-2.5 rounded-xl border text-start text-xs font-black cursor-pointer ${
                      formData.shopQrCodeMode === 'default'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    3. Default Masjid QR
                  </button>
                </div>

                {formData.shopQrCodeMode === 'custom_image' && isSadar && (
                  <div>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
                      {uploadingShopImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      <span>{language === 'ur' ? 'اسٹور QR فوٹو اپلوڈ کریں' : 'Upload Store QR Image'}</span>
                      <input type="file" accept="image/*" onChange={handleShopQrUpload} className="hidden" />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="w-36 h-36 bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center">
                  <img src={previewShopQrUrl} alt="Shopping Store QR Preview" className="w-full h-full object-contain" />
                </div>
                <span className="text-[11px] font-bold text-slate-600 text-center">
                  {language === 'ur' ? 'لائیو شاپنگ QR پیش نظارہ' : 'Live Store QR Preview'}
                </span>
                {isSadar && (
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{language === 'ur' ? 'شاپنگ سیٹنگز محفوظ کریں' : 'Save Store Settings'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

      </form>

      {/* Remote Mandatory App Update Broadcast Control for Authorized Panels */}
      {isAuthorized && (
        <div className="bg-white rounded-3xl p-6 border border-emerald-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-emerald-700 text-white shadow-xs">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  {language === 'ur'
                    ? 'تمام موبائل صارفین کو لازمی اپڈیٹ بھیجیں'
                    : language === 'hi'
                      ? 'सभी मोबाइल उपयोगकर्ताओं को अनिवार्य अपडेट भेजें'
                      : 'Broadcast Mandatory App Update'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'ur'
                    ? 'اس بٹن سے ہر موبائل پر فوری اپڈیٹ پاپ اپ ظاہر ہو جائے گا اور پرانا ورژن بند ہو جائے گا'
                    : 'Forces all connected mobile devices to update immediately before continuing'}
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500">
              {import.meta.env.VITE_APP_BUILD_ID || (typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'v1')}
            </span>
          </div>

          {broadcastSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {language === 'ur'
                  ? 'تمام موبائل صارفین کے لیے لازمی اپڈیٹ جاری کر دیا گیا ہے!'
                  : 'Mandatory update broadcast sent to all mobile users!'}
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              maxLength={200}
              value={updateBroadcastNote}
              onChange={(e) => setUpdateBroadcastNote(e.target.value)}
              placeholder={
                language === 'ur'
                  ? 'اپڈیٹ کا پیغام لکھیں (اختیاری، مثلاً: نئی رپورٹ شامل کی گئی ہے)'
                  : 'Optional update note for mobile users...'
              }
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="button"
              onClick={handleBroadcastMandatoryUpdate}
              disabled={broadcastingUpdate}
              className="px-5 py-2.5 min-h-[44px] bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer shrink-0"
            >
              {broadcastingUpdate ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>
                {language === 'ur'
                  ? 'تمام موبائل پر اپڈیٹ بھیجیں'
                  : language === 'hi'
                    ? 'सभी मोबाइल पर अपडेट भेजें'
                    : 'Push Update Now'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Render Login Modals when requested from prompt banner */}
      {loginModalFolder && (
        <KhazanchiLoginModal
          isOpen={true}
          onClose={() => setLoginModalFolder(null)}
          folder={loginModalFolder}
        />
      )}

      {isSadarModalOpen && (
        <SadarSecurityModal
          isOpen={true}
          onClose={() => setIsSadarModalOpen(false)}
        />
      )}

    </div>
  );
};
