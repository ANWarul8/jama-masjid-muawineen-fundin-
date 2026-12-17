import React, { useState } from 'react';
import { ShopOrder, ShopOrderStatus } from '../types';
import { printShippingLabel, downloadShippingLabelPng } from '../lib/shippingLabel';
import {
  ClipboardList,
  Printer,
  Download,
  Truck,
  CheckCircle2,
  Image as ImageIcon,
  Receipt,
  Loader2,
  X,
  RotateCcw,
  Copy,
  Check,
} from 'lucide-react';

interface SadarOrdersTabProps {
  orders: ShopOrder[];
  language: string;
  storeName: string;
  targetOrderEmail: string;
  statusLabels: Record<ShopOrderStatus, { ur: string; hi: string; en: string; cls: string }>;
  onUpdateStatus: (orderId: string, status: ShopOrderStatus) => Promise<void>;
  onUpdateOrderDetails: (orderId: string, patch: Partial<ShopOrder>) => Promise<void>;
}

export const SadarOrdersTab: React.FC<SadarOrdersTabProps> = ({
  orders,
  language,
  storeName,
  targetOrderEmail,
  statusLabels,
  onUpdateStatus,
  onUpdateOrderDetails,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | ShopOrderStatus>('all');
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Tracking inline edit state
  const [trackingEditId, setTrackingEditId] = useState<string | null>(null);
  const [courierInput, setCourierInput] = useState<string>('');
  const [trackingNumInput, setTrackingNumInput] = useState<string>('');
  const [trackingNoteInput, setTrackingNoteInput] = useState<string>('');
  const [savingTrackingId, setSavingTrackingId] = useState<string | null>(null);

  // Refund UTR inline edit state (per cancelled order)
  const [refundDrafts, setRefundDrafts] = useState<
    Record<string, { utr: string; amount: string; note: string }>
  >({});
  const [savingRefundId, setSavingRefundId] = useState<string | null>(null);
  const [refundFeedback, setRefundFeedback] = useState<Record<string, string>>({});

  const filteredOrders =
    statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

  const openTrackingEditor = (order: ShopOrder) => {
    setTrackingEditId(order.id);
    setCourierInput(order.trackingCourier || '');
    setTrackingNumInput(order.trackingNumber || '');
    setTrackingNoteInput(order.trackingNote || '');
  };

  const handleSaveTracking = async (orderId: string) => {
    setSavingTrackingId(orderId);
    try {
      await onUpdateOrderDetails(orderId, {
        trackingCourier: courierInput.trim(),
        trackingNumber: trackingNumInput.trim(),
        trackingNote: trackingNoteInput.trim(),
      });
      setTrackingEditId(null);
    } finally {
      setSavingTrackingId(null);
    }
  };

  const getRefundDraft = (order: ShopOrder) => {
    return (
      refundDrafts[order.id] || {
        utr: order.refundUtr || '',
        amount: String(order.refundAmount ?? order.totalAmount),
        note: order.refundNote || '',
      }
    );
  };

  const setRefundDraftField = (
    order: ShopOrder,
    field: 'utr' | 'amount' | 'note',
    value: string
  ) => {
    const current = getRefundDraft(order);
    setRefundDrafts((prev) => ({
      ...prev,
      [order.id]: { ...current, [field]: value },
    }));
  };

  const handleSaveRefundUtr = async (order: ShopOrder) => {
    const draft = getRefundDraft(order);
    const cleanUtr = draft.utr.trim();
    if (cleanUtr.length < 6) {
      setRefundFeedback((prev) => ({
        ...prev,
        [order.id]:
          language === 'hi'
            ? 'कृपया सही रिफंड UTR नंबर दर्ज करें (कम से कम 6 अक्षर)'
            : 'Please enter a valid Refund UTR number (min 6 chars)',
      }));
      return;
    }
    setSavingRefundId(order.id);
    setRefundFeedback((prev) => ({ ...prev, [order.id]: '' }));
    try {
      await onUpdateOrderDetails(order.id, {
        status: 'cancelled',
        refundStatus: 'completed',
        refundUtr: cleanUtr,
        refundAmount: Math.max(0, Math.round(Number(draft.amount) || order.totalAmount)),
        refundNote: draft.note.trim(),
        refundedAt: new Date().toISOString(),
      });
      setRefundFeedback((prev) => ({
        ...prev,
        [order.id]:
          language === 'hi'
            ? 'रिफंड UTR सेव हो गया — अब कस्टमर को My Orders में दिख रहा है।'
            : 'Refund UTR saved — now visible to customer in My Orders.',
      }));
    } finally {
      setSavingRefundId(null);
    }
  };

  const handleCopy = (key: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="space-y-4">
      {/* Status Filter Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const).map(
          (statusKey) => (
            <button
              key={statusKey}
              type="button"
              onClick={() => setStatusFilter(statusKey)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                statusFilter === statusKey
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {statusKey === 'all'
                ? language === 'ur'
                  ? `تمام (${orders.length})`
                  : `All (${orders.length})`
                : statusLabels[statusKey][language as 'ur' | 'hi' | 'en'] ||
                  statusLabels[statusKey].en}
            </button>
          )
        )}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-2">
          <ClipboardList className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-black text-slate-800">
            {language === 'ur' ? 'ابھی کوئی آرڈر نہیں ملا' : 'No orders found'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const stMeta = statusLabels[order.status] || statusLabels.pending;
            const refundDraft = getRefundDraft(order);
            const isCancelled = order.status === 'cancelled';

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4 shadow-xs"
              >
                {/* Order Header + Status + Print / Download Shipping Label */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-black text-slate-900">
                        {order.customerName}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-600">
                        ({order.phone})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border ${stMeta.cls}`}
                      >
                        {stMeta[language as 'ur' | 'hi' | 'en'] || stMeta.en}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                      #{order.id.slice(-8).toUpperCase()} ·{' '}
                      {new Date(order.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-black font-mono tabular-nums text-emerald-800 me-1">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </span>

                    {/* Print & Download Shipping Address Label Buttons */}
                    <button
                      type="button"
                      onClick={() => printShippingLabel(order, storeName, targetOrderEmail)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Printer className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {language === 'ur'
                          ? 'پتہ پرنٹ کریں'
                          : language === 'hi'
                            ? 'पता प्रिंट करें'
                            : 'Print Address'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadShippingLabelPng(order, storeName, targetOrderEmail)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {language === 'ur'
                          ? 'پتہ ڈاؤنلوڈ'
                          : language === 'hi'
                            ? 'पता डाउनलोड'
                            : 'Download Label'}
                      </span>
                    </button>

                    <select
                      value={order.status}
                      onChange={(e) =>
                        void onUpdateStatus(order.id, e.target.value as ShopOrderStatus)
                      }
                      className="min-h-[38px] bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      <option value="pending">
                        {statusLabels.pending[language as 'ur' | 'hi' | 'en'] || 'Pending'}
                      </option>
                      <option value="confirmed">
                        {statusLabels.confirmed[language as 'ur' | 'hi' | 'en'] || 'Confirmed'}
                      </option>
                      <option value="shipped">
                        {statusLabels.shipped[language as 'ur' | 'hi' | 'en'] || 'Shipped'}
                      </option>
                      <option value="delivered">
                        {statusLabels.delivered[language as 'ur' | 'hi' | 'en'] || 'Delivered'}
                      </option>
                      <option value="cancelled">
                        {statusLabels.cancelled[language as 'ur' | 'hi' | 'en'] || 'Cancelled'}
                      </option>
                    </select>
                  </div>
                </div>

                {/* Address & Items Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-2">
                    <span className="text-[11px] font-black uppercase text-slate-400 block">
                      {language === 'ur' ? 'ڈلیوری پتہ (PIN Location)' : 'Delivery Address'}
                    </span>
                    <p className="font-bold text-slate-800 leading-relaxed">
                      {order.streetAddress}
                    </p>
                    <p className="text-slate-600">
                      {[order.areaOrPostOffice, order.cityOrDistrict, order.state]
                        .filter(Boolean)
                        .join(', ')}{' '}
                      — <span className="font-mono font-bold tabular-nums">{order.pincode}</span>
                    </p>

                    {/* Payment Proof Verification Strip */}
                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono text-[11px] font-bold text-slate-900">
                        <Receipt className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>UTR: {order.upiRef || 'N/A'}</span>
                        {order.upiRef && (
                          <button
                            type="button"
                            onClick={() => handleCopy(`utr-${order.id}`, order.upiRef!)}
                            className="ms-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                            title="Copy UTR"
                          >
                            {copiedKey === `utr-${order.id}` ? (
                              <Check className="w-3 h-3 text-emerald-700" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </span>

                      {order.paymentProofUrl && (
                        <button
                          type="button"
                          onClick={() => setProofPreviewUrl(order.paymentProofUrl!)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-[11px] font-black cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {language === 'hi' ? 'पेमेंट स्क्रीनशॉट देखें' : 'Verify Screenshot'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] font-black uppercase text-slate-400 block">
                      {language === 'ur' ? 'خریدے گئے سامان و ادائیگی' : 'Items & Email Status'}
                    </span>
                    <div className="space-y-1.5">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${order.id}-${idx}`}
                          className="flex items-start justify-between gap-2 text-slate-800 font-bold"
                        >
                          <div className="min-w-0">
                            <span className="block truncate">
                              {item.name} × {item.quantity}
                            </span>
                            {item.variantLabel && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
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
                    <div className="pt-1 text-[11px] text-slate-500">
                      <span
                        className={
                          order.emailSent
                            ? 'text-emerald-700 font-bold'
                            : 'text-amber-700 font-bold'
                        }
                      >
                        {order.emailSent ? 'Email Sent' : 'Email Pending'} (
                        {order.targetEmail || targetOrderEmail})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Shipment Tracking Info Editor (for active orders) */}
                {!isCancelled && (
                  <div className="pt-3 border-t border-slate-100">
                    {trackingEditId === order.id ? (
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                        <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-emerald-700" />
                          <span>
                            {language === 'hi'
                              ? 'कूरियर / ट्रैकिंग डिटेल अपडेट करें'
                              : 'Update Courier & Tracking Details'}
                          </span>
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={courierInput}
                            onChange={(e) => setCourierInput(e.target.value)}
                            placeholder="Courier (e.g. India Post, DTDC)"
                            className="min-h-[36px] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
                          />
                          <input
                            type="text"
                            value={trackingNumInput}
                            onChange={(e) => setTrackingNumInput(e.target.value)}
                            placeholder="Tracking / AWB Number"
                            className="min-h-[36px] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900"
                          />
                          <input
                            type="text"
                            value={trackingNoteInput}
                            onChange={(e) => setTrackingNoteInput(e.target.value)}
                            placeholder="Delivery Note (optional)"
                            className="min-h-[36px] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingTrackingId === order.id}
                            onClick={() => void handleSaveTracking(order.id)}
                            className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                          >
                            {savingTrackingId === order.id && (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            )}
                            <span>{language === 'hi' ? 'ट्रैकिंग सेव करें' : 'Save Tracking'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTrackingEditId(null)}
                            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="text-slate-600 flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          {order.trackingCourier || order.trackingNumber ? (
                            <span className="font-bold text-slate-800">
                              {order.trackingCourier || 'Courier'}:{' '}
                              <span className="font-mono text-emerald-800">
                                {order.trackingNumber || 'Updated'}
                              </span>
                              {order.trackingNote ? ` · ${order.trackingNote}` : ''}
                            </span>
                          ) : (
                            <span>
                              {language === 'hi'
                                ? 'कस्टमर ट्रैकिंग के लिए कूरियर / AWB नंबर जोड़ें'
                                : 'Add courier & tracking number for customer tracking'}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => openTrackingEditor(order)}
                          className="min-h-[34px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-black cursor-pointer"
                        >
                          {order.trackingNumber
                            ? language === 'hi'
                              ? 'ट्रैकिंग बदलें'
                              : 'Edit Tracking'
                            : language === 'hi'
                              ? '+ ट्रैकिंग नंबर जोड़ें'
                              : '+ Add Tracking'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Cancelled Order Refund UTR Entry Panel */}
                {isCancelled && (
                  <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                        <RotateCcw className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>
                          {language === 'ur'
                            ? 'کینسل آرڈر ریفنڈ UTR درج کریں (کسٹمر کو My Orders میں نظر آئے گا)'
                            : language === 'hi'
                              ? 'कैंसिल ऑर्डर रिफंड UTR डालें (कस्टमर को My Orders में दिखेगा)'
                              : 'Cancelled Order — Enter Refund UTR (Shown in Customer My Orders)'}
                        </span>
                      </span>
                      {order.refundUtr && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-black">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Refunded</span>
                        </span>
                      )}
                    </div>

                    {order.cancelReason && (
                      <p className="text-[11px] font-semibold text-rose-800">
                        Cancel Reason ({order.cancelledBy === 'customer' ? 'Customer' : 'Sadar'}):{' '}
                        {order.cancelReason}
                      </p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-1">
                          {language === 'hi' ? 'रिफंड UTR नंबर *' : 'Refund UTR Number *'}
                        </label>
                        <input
                          type="text"
                          value={refundDraft.utr}
                          onChange={(e) => setRefundDraftField(order, 'utr', e.target.value)}
                          placeholder="e.g. 429100998877"
                          className="w-full min-h-[38px] bg-white border border-amber-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-1">
                          {language === 'hi' ? 'रिफंड राशि (₹)' : 'Refund Amount (₹)'}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={refundDraft.amount}
                          onChange={(e) => setRefundDraftField(order, 'amount', e.target.value)}
                          className="w-full min-h-[38px] bg-white border border-amber-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-700 mb-1">
                          {language === 'hi' ? 'रिफंड नोट (ऑप्शनल)' : 'Refund Note (Optional)'}
                        </label>
                        <input
                          type="text"
                          value={refundDraft.note}
                          onChange={(e) => setRefundDraftField(order, 'note', e.target.value)}
                          placeholder="e.g. Refunded to customer UPI"
                          className="w-full min-h-[38px] bg-white border border-amber-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={savingRefundId === order.id}
                        onClick={() => void handleSaveRefundUtr(order)}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                      >
                        {savingRefundId === order.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {order.refundUtr
                            ? language === 'hi'
                              ? 'रिफंड UTR अपडेट करें'
                              : 'Update Refund UTR'
                            : language === 'hi'
                              ? 'रिफंड UTR सेव करें'
                              : 'Save Refund UTR & Mark Refunded'}
                        </span>
                      </button>

                      {refundFeedback[order.id] && (
                        <span className="text-[11px] font-bold text-emerald-800">
                          {refundFeedback[order.id]}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Payment Screenshot Verification Modal */}
      {proofPreviewUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4"
          onClick={() => setProofPreviewUrl(null)}
        >
          <div
            className="relative max-w-lg w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <span className="text-xs font-black">Customer UPI Payment Screenshot</span>
              <button
                type="button"
                onClick={() => setProofPreviewUrl(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-slate-100 flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={proofPreviewUrl}
                alt="Customer UPI payment screenshot"
                className="max-h-[70vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
