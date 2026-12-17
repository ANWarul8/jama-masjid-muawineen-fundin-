import React, { useState, useMemo } from 'react';
import { ShopOrder, ShopOrderStatus } from '../types';
import {
  Package,
  Search,
  CheckCircle2,
  Truck,
  Clock,
  XCircle,
  Copy,
  Check,
  MapPin,
  Receipt,
  AlertTriangle,
  ShieldCheck,
  Loader2,
  X,
  Image as ImageIcon,
} from 'lucide-react';

interface MyOrdersTrackingTabProps {
  orders: ShopOrder[];
  savedOrderIds: string[];
  savedPhone: string;
  language: string;
  onCancelOrder: (orderId: string, reason: string) => Promise<void>;
  onGoToCatalog: () => void;
}

const STEP_KEYS: Array<{
  key: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  ur: string;
  hi: string;
  en: string;
}> = [
  { key: 'pending', ur: 'آرڈر درج', hi: 'ऑर्डर दर्ज', en: 'Order Placed' },
  { key: 'confirmed', ur: 'تصدیق شدہ', hi: 'कन्फर्म हुआ', en: 'Confirmed' },
  { key: 'shipped', ur: 'روانہ / شپڈ', hi: 'डिस्पैच / शिप्ड', en: 'Shipped' },
  { key: 'delivered', ur: 'ڈلیور ہو گیا', hi: 'डिलीवर हुआ', en: 'Delivered' },
];

function getStepRank(status: ShopOrderStatus): number {
  switch (status) {
    case 'pending':
      return 0;
    case 'confirmed':
      return 1;
    case 'shipped':
      return 2;
    case 'delivered':
      return 3;
    default:
      return -1;
  }
}

function normalizeDigits(raw: string): string {
  return String(raw || '').replace(/\D/g, '');
}

export const MyOrdersTrackingTab: React.FC<MyOrdersTrackingTabProps> = ({
  orders,
  savedOrderIds,
  savedPhone,
  language,
  onCancelOrder,
  onGoToCatalog,
}) => {
  const [lookupInput, setLookupInput] = useState<string>(savedPhone || '');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [cancelOpenId, setCancelOpenId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);

  const savedIdSet = useMemo(() => new Set(savedOrderIds), [savedOrderIds]);

  const matchingOrders = useMemo(() => {
    const query = lookupInput.trim().toLowerCase();
    const queryDigits = normalizeDigits(query);

    const list = orders.filter((order) => {
      // If user typed a lookup query, match by phone (last 10 digits or substring) OR order ID (full or last 8 chars)
      if (query.length > 0) {
        const orderIdLower = order.id.toLowerCase();
        const shortId = orderIdLower.slice(-8);
        const orderDigits = normalizeDigits(order.phone);
        const matchId =
          orderIdLower.includes(query.replace(/^#/, '')) ||
          shortId.includes(query.replace(/^#/, ''));
        const matchPhone =
          queryDigits.length >= 4 &&
          (orderDigits.includes(queryDigits) ||
            (queryDigits.length >= 10 && orderDigits.slice(-10) === queryDigits.slice(-10)));
        return matchId || matchPhone;
      }

      // Default view with empty search: show all orders placed on this device
      return savedIdSet.has(order.id);
    });

    return list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [orders, lookupInput, savedIdSet]);

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleConfirmCancel = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await onCancelOrder(orderId, cancelReason.trim());
      setCancelOpenId(null);
      setCancelReason('');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Lookup Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                {language === 'ur'
                  ? 'میرے آرڈرز اور آرڈر ٹریکنگ'
                  : language === 'hi'
                    ? 'मेरे ऑर्डर और ऑर्डर ट्रैकिंग'
                    : 'My Orders & Live Tracking'}
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'ur'
                ? 'اپنا موبائل نمبر یا آرڈر آئی ڈی درج کر کے آرڈر کی صورتحال اور ریفنڈ UTR دیکھیں۔'
                : language === 'hi'
                  ? 'अपना मोबाइल नंबर या ऑर्डर ID डालकर लाइव ट्रैकिंग और कैंसिल रिफंड UTR देखें।'
                  : 'Enter your phone number or Order ID to track delivery status and refund UTR.'}
            </p>
          </div>
          {savedOrderIds.length > 0 && lookupInput.trim() !== '' && (
            <button
              type="button"
              onClick={() => setLookupInput('')}
              className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
            >
              {language === 'hi'
                ? `इस डिवाइस के ऑर्डर (${savedOrderIds.length})`
                : `Show this device's orders (${savedOrderIds.length})`}
            </button>
          )}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={lookupInput}
            onChange={(e) => setLookupInput(e.target.value)}
            placeholder={
              language === 'ur'
                ? 'موبائل نمبر (مثلاً 9876543210) یا Order ID درج کریں...'
                : language === 'hi'
                  ? 'मोबाइल नंबर (जैसे 9876543210) या Order ID दर्ज करें...'
                  : 'Search by Phone Number or Order ID (e.g. #A1B2C3D4)...'
            }
            className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl ps-10 pe-10 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {lookupInput && (
            <button
              type="button"
              onClick={() => setLookupInput('')}
              aria-label="Clear search"
              className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {matchingOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
            <Package className="w-7 h-7" />
          </div>
          <h4 className="text-sm font-black text-slate-900">
            {lookupInput.trim()
              ? language === 'ur'
                ? 'اس نمبر یا آرڈر آئی ڈی سے کوئی آرڈر نہیں ملا'
                : language === 'hi'
                  ? 'इस नंबर या ऑर्डर ID से कोई ऑर्डर नहीं मिला'
                  : 'No orders matched your phone number or Order ID'
              : language === 'ur'
                ? 'اس ڈیوائس پر ابھی کوئی آرڈر موجود نہیں'
                : language === 'hi'
                  ? 'इस डिवाइस पर अभी कोई ऑर्डर नहीं मिला'
                  : 'No orders placed on this device yet'}
          </h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {language === 'hi'
              ? 'अगर आपने किसी दूसरे फोन से ऑर्डर किया था तो ऊपर अपना मोबाइल नंबर डालें।'
              : 'If you ordered from another phone, enter your mobile number or Order ID above.'}
          </p>
          <button
            type="button"
            onClick={onGoToCatalog}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer"
          >
            <span>{language === 'hi' ? 'शॉपिंग स्टोर देखें' : 'Browse Store'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {matchingOrders.map((order) => {
            const shortId = order.id.slice(-8).toUpperCase();
            const isCancelled = order.status === 'cancelled';
            const canCustomerCancel =
              order.status === 'pending' || order.status === 'confirmed';
            const rank = getStepRank(order.status);

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4 shadow-xs"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-black font-mono text-slate-900 tabular-nums">
                        Order #{shortId}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(`id-${order.id}`, shortId)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-700 cursor-pointer"
                      >
                        {copiedKey === `id-${order.id}` ? (
                          <Check className="w-3 h-3 text-emerald-700" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedKey === `id-${order.id}` ? 'Copied' : 'Copy ID'}</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {new Date(order.createdAt).toLocaleString('en-IN')} · {order.customerName} (
                      <span className="font-mono">{order.phone}</span>)
                    </p>
                  </div>

                  <div className="text-end">
                    <span className="text-lg font-black font-mono tabular-nums text-emerald-800 block">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      Prepaid · UPI
                    </span>
                  </div>
                </div>

                {/* Live Order Tracking Timeline OR Cancelled & Refund UTR Card */}
                {!isCancelled ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-emerald-700" />
                        <span>
                          {language === 'ur'
                            ? 'لائیو آرڈر ٹریکنگ'
                            : language === 'hi'
                              ? 'लाइव ऑर्डर ट्रैकिंग'
                              : 'Live Order Tracking'}
                        </span>
                      </span>
                      {order.updatedAt && (
                        <span className="text-[10px] font-mono text-slate-400">
                          Updated {new Date(order.updatedAt).toLocaleDateString('en-IN')}
                        </span>
                      )}
                    </div>

                    {/* 4-Step Progress Stepper */}
                    <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                      {STEP_KEYS.map((step, idx) => {
                        const completed = idx <= rank;
                        const isCurrent = idx === rank;
                        return (
                          <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
                            <div className="w-full flex items-center">
                              <div
                                className={`h-1 flex-1 rounded-full ${
                                  idx === 0
                                    ? 'bg-transparent'
                                    : idx <= rank
                                      ? 'bg-emerald-600'
                                      : 'bg-slate-200'
                                }`}
                              />
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 ${
                                  completed
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'bg-white border-slate-300 text-slate-400'
                                } ${isCurrent ? 'ring-4 ring-emerald-100' : ''}`}
                              >
                                {completed ? (
                                  <Check className="w-3.5 h-3.5" />
                                ) : (
                                  <Clock className="w-3 h-3" />
                                )}
                              </div>
                              <div
                                className={`h-1 flex-1 rounded-full ${
                                  idx === STEP_KEYS.length - 1
                                    ? 'bg-transparent'
                                    : idx < rank
                                      ? 'bg-emerald-600'
                                      : 'bg-slate-200'
                                }`}
                              />
                            </div>
                            <span
                              className={`text-[10px] sm:text-[11px] leading-tight ${
                                completed ? 'font-black text-slate-900' : 'font-semibold text-slate-400'
                              }`}
                            >
                              {language === 'ur'
                                ? step.ur
                                : language === 'hi'
                                  ? step.hi
                                  : step.en}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Courier / AWB Tracking Details (if entered by Sadar) */}
                    {(order.trackingCourier || order.trackingNumber || order.trackingNote) && (
                      <div className="pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="space-y-0.5">
                          {(order.trackingCourier || order.trackingNumber) && (
                            <p className="font-bold text-slate-800">
                              {order.trackingCourier ? `${order.trackingCourier}: ` : 'Tracking No: '}
                              <span className="font-mono font-black text-emerald-800">
                                {order.trackingNumber || 'In Progress'}
                              </span>
                            </p>
                          )}
                          {order.trackingNote && (
                            <p className="text-[11px] text-slate-600">{order.trackingNote}</p>
                          )}
                        </div>
                        {order.trackingNumber && (
                          <button
                            type="button"
                            onClick={() => handleCopy(`trk-${order.id}`, order.trackingNumber!)}
                            className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === `trk-${order.id}` ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedKey === `trk-${order.id}` ? 'Copied' : 'Copy AWB'}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  /* CANCELLED & REFUND UTR PANEL */
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5">
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div className="text-xs space-y-0.5">
                        <p className="font-black text-rose-900">
                          {language === 'ur'
                            ? 'یہ آرڈر منسوخ (Cancel) کر دیا گیا ہے'
                            : language === 'hi'
                              ? 'यह ऑर्डर कैंसिल कर दिया गया है'
                              : 'This Order Was Cancelled'}
                        </p>
                        <p className="text-rose-700">
                          {order.cancelledBy === 'customer'
                            ? language === 'hi'
                              ? 'कस्टमर द्वारा कैंसिल किया गया'
                              : 'Cancelled by Customer'
                            : language === 'hi'
                              ? 'स्टोर एडमिन (सदर) द्वारा कैंसिल किया गया'
                              : 'Cancelled by Store Admin'}
                          {order.cancelledAt
                            ? ` · ${new Date(order.cancelledAt).toLocaleString('en-IN')}`
                            : ''}
                        </p>
                        {order.cancelReason && (
                          <p className="text-rose-800 font-semibold">
                            Reason: {order.cancelReason}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Refund Status & Refund UTR Display */}
                    {order.refundUtr ? (
                      <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-300 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                            <span>
                              {language === 'ur'
                                ? 'رقم واپس کر دی گئی (Refund Completed)'
                                : language === 'hi'
                                  ? 'पेमेंट वापस कर दिया गया (Refund Completed)'
                                  : 'Payment Refunded'}
                            </span>
                          </span>
                          <span className="text-sm font-black font-mono tabular-nums text-emerald-900">
                            ₹{(order.refundAmount ?? order.totalAmount).toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-emerald-200">
                          <div>
                            <span className="block text-[10px] font-bold uppercase text-slate-500">
                              {language === 'hi'
                                ? 'रिफंड UTR / ट्रांज़ैक्शन नंबर'
                                : 'Refund UTR / Reference Number'}
                            </span>
                            <span className="font-mono text-sm font-black tracking-wider text-slate-900 tabular-nums">
                              {order.refundUtr}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopy(`ref-${order.id}`, order.refundUtr!)}
                            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedKey === `ref-${order.id}` ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedKey === `ref-${order.id}` ? 'Copied' : 'Copy UTR'}</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-900">
                          {order.refundedAt && (
                            <span>
                              Refund Date: {new Date(order.refundedAt).toLocaleString('en-IN')}
                            </span>
                          )}
                          {order.refundNote && (
                            <span className="font-semibold">{order.refundNote}</span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-xs text-amber-900">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="font-bold">
                          {language === 'ur'
                            ? 'رقم کی واپسی زیرِ التوا ہے — صدر کی جانب سے ادائیگی واپس ہوتے ہی Refund UTR نمبر یہاں نظر آئے گا۔'
                            : language === 'hi'
                              ? 'पेमेंट रिफंड प्रक्रिया में है — पेमेंट वापस होते ही रिफंड UTR नंबर यहीं दिखाई देगा।'
                              : 'Refund Pending — once store admin returns your payment, the Refund UTR number will appear here.'}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Items + Address + Payment Proof Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">
                      {language === 'hi' ? 'ऑर्डर किए गए सामान' : 'Ordered Items'}
                    </span>
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-it-${idx}`}
                        className="flex items-start justify-between gap-2 font-bold text-slate-800"
                      >
                        <div className="min-w-0">
                          <span className="block truncate">
                            {item.name} × {item.quantity}
                          </span>
                          {item.variantLabel && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                              {item.colorHex && (
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-slate-300 shrink-0"
                                  style={{ backgroundColor: item.colorHex }}
                                  aria-hidden="true"
                                />
                              )}
                              <span>{item.variantLabel}</span>
                            </span>
                          )}
                        </div>
                        <span className="font-mono tabular-nums shrink-0">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{language === 'hi' ? 'डिलीवरी पता' : 'Delivery Address'}</span>
                      </span>
                      <p className="font-bold text-slate-800 mt-0.5">{order.streetAddress}</p>
                      <p className="text-slate-600">
                        {[order.areaOrPostOffice, order.cityOrDistrict, order.state]
                          .filter(Boolean)
                          .join(', ')}{' '}
                        — <span className="font-mono font-bold">{order.pincode}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-mono font-bold text-slate-800">
                        <Receipt className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Paid UTR: {order.upiRef || 'N/A'}</span>
                      </span>
                      {order.paymentProofUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewProofUrl(order.paymentProofUrl!)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-bold text-emerald-800 cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>{language === 'hi' ? 'पेमेंट रसीद देखें' : 'View Receipt'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Customer Cancel Option (Only before dispatch: pending / confirmed) */}
                {canCustomerCancel && (
                  <div className="pt-3 border-t border-slate-100">
                    {cancelOpenId === order.id ? (
                      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5">
                        <p className="text-xs font-black text-rose-900">
                          {language === 'hi'
                            ? 'क्या आप इस ऑर्डर को कैंसिल करना चाहते हैं?'
                            : 'Confirm Order Cancellation?'}
                        </p>
                        <input
                          type="text"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          maxLength={200}
                          placeholder={
                            language === 'hi'
                              ? 'कैंसिल करने का कारण (ऑप्शनल)...'
                              : 'Reason for cancellation (optional)...'
                          }
                          className="w-full min-h-[38px] bg-white border border-rose-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={cancellingId === order.id}
                            onClick={() => void handleConfirmCancel(order.id)}
                            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                          >
                            {cancellingId === order.id && (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            )}
                            <span>
                              {language === 'hi' ? 'हाँ, ऑर्डर कैंसिल करें' : 'Yes, Cancel Order'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCancelOpenId(null);
                              setCancelReason('');
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                          >
                            {language === 'hi' ? 'वापस जाएं' : 'Keep Order'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>
                            {language === 'hi'
                              ? 'डिस्पैच से पहले आप ऑर्डर कैंसिल कर सकते हैं।'
                              : 'You can cancel this order before dispatch.'}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCancelOpenId(order.id);
                            setCancelReason('');
                          }}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-black cursor-pointer"
                        >
                          {language === 'ur'
                            ? 'آرڈر منسوخ کریں'
                            : language === 'hi'
                              ? 'ऑर्डर कैंसिल करें'
                              : 'Cancel Order'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Payment Screenshot Lightbox Modal */}
      {previewProofUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4"
          onClick={() => setPreviewProofUrl(null)}
        >
          <div
            className="relative max-w-lg w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <span className="text-xs font-black">UPI Payment Receipt Screenshot</span>
              <button
                type="button"
                onClick={() => setPreviewProofUrl(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-slate-100 flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={previewProofUrl}
                alt="UPI payment receipt"
                className="max-h-[70vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
