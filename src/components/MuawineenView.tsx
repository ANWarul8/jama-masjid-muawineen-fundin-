import React, { useState, useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Muawin, Transaction } from '../types';
import { openShareUrl } from '../lib/shareHelper';
import { 
  HeartHandshake, 
  Search, 
  UserPlus, 
  Phone, 
  MapPin, 
  Calendar, 
  MessageCircle, 
  ArrowDownLeft, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  History,
  Coins,
  ChevronDown
} from 'lucide-react';

interface MuawineenViewProps {
  onOpenMuawinModal: (m?: Muawin) => void;
  onQuickCollect: (m: Muawin) => void;
}

export const MuawineenView: React.FC<MuawineenViewProps> = ({
  onOpenMuawinModal,
  onQuickCollect
}) => {
  const { 
    muawineen, 
    transactions, 
    deleteMuawin, 
    formatMoney, 
    t, 
    language, 
    currency, 
    settings,
    activeMonth,
    isAdmin 
  } = useMosque();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedMuawinForHistory, setSelectedMuawinForHistory] = useState<Muawin | null>(null);

  // Filtered Muawineen
  const filteredList = useMemo(() => {
    return muawineen.filter(m => {
      const matchSearch = 
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.serialNo && m.serialNo.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (m.phone && m.phone.includes(searchQuery)) ||
        (m.address && m.address.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchStatus = statusFilter === 'all' || m.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [muawineen, searchQuery, statusFilter]);

  // Aggregate stats
  const stats = useMemo(() => {
    const totalPledged = muawineen
      .filter(m => m.status === 'active')
      .reduce((sum, m) => sum + (m.monthlyPledge || 0), 0);

    const activeCount = muawineen.filter(m => m.status === 'active').length;
    const avgPledge = activeCount > 0 ? Math.round(totalPledged / activeCount) : 0;

    return {
      totalCount: muawineen.length,
      activeCount,
      totalPledged,
      avgPledge
    };
  }, [muawineen]);

  // Check if a muawin paid in active month
  const hasPaidActiveMonth = (muawinId: string) => {
    return transactions.some(
      tx => tx.type === 'income' && 
      tx.muawinId === muawinId && 
      (tx.monthCovered === activeMonth || (tx.date && tx.date.startsWith(activeMonth)))
    );
  };

  const handleSendReminder = (m: Muawin) => {
    const phone = m.phone ? m.phone.replace(/[^0-9]/g, '') : '';
    const fundName = language === 'ur'
      ? 'معاونین فنڈنگ'
      : language === 'hi'
        ? 'मुआविनीन फ़ंडिंग'
        : 'Muawineen Funding';

    const message = t('whatsappReminderTemplate')(
      m.name,
      fundName,
      activeMonth,
      m.monthlyPledge,
      currency
    );

    const url = phone 
      ? `https://wa.me/${phone}?text=${message}`
      : `https://wa.me/?text=${message}`;

    void openShareUrl(url, decodeURIComponent(message));
  };

  const handleDelete = async (m: Muawin) => {
    if (window.confirm(`${t('confirmDelete')} (${m.name})`)) {
      await deleteMuawin(m.id);
    }
  };

  // Get payment history for a muawin
  const muawinPayments = useMemo(() => {
    if (!selectedMuawinForHistory) return [];
    return transactions.filter(tx => tx.muawinId === selectedMuawinForHistory.id && tx.type === 'income');
  }, [transactions, selectedMuawinForHistory]);

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Stats */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-6 h-6 text-emerald-700" />
              {t('navMuawineen')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              مسجد کے ماہانہ معاونین، مستقل عطیہ دہندگان اور خیر خواہ حضرات کی فہرست
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => onOpenMuawinModal()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{t('addNewMuawin')}</span>
            </button>
          )}
        </div>

        {/* 3 Metrics Mini Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-500 block font-medium">{t('activeMuawineen')}</span>
            <span className="text-xl font-black text-slate-900 font-mono mt-0.5 block">{stats.activeCount} / {stats.totalCount}</span>
          </div>
          <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-100">
            <span className="text-[11px] text-emerald-800 block font-medium">{t('muawineenTarget')}</span>
            <span className="text-xl font-black text-emerald-800 font-mono mt-0.5 block">{formatMoney(stats.totalPledged)}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-500 block font-medium">اوسط تعاون / Average</span>
            <span className="text-xl font-black text-slate-900 font-mono mt-0.5 block">{formatMoney(stats.avgPledge)}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-500 block font-medium">{t('selectMonth')}</span>
            <span className="text-base font-bold text-slate-800 font-mono mt-0.5 block">{activeMonth}</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('search')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl ps-9 pe-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">{t('all')} ({t('status')})</option>
            <option value="active">{t('active')}</option>
            <option value="inactive">{t('inactive')}</option>
          </select>
        </div>
      </div>

      {/* Muawineen Cards Grid */}
      {filteredList.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <HeartHandshake className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">کوئی معاون نہیں ملا</p>
          <p className="text-xs text-slate-500 mt-1">تلاش تبدیل کریں یا نیا معاون درج کریں۔</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredList.map((m) => {
            const isPaidThisMonth = hasPaidActiveMonth(m.id);
            return (
              <div 
                key={m.id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-emerald-300 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Card Top: Serial & Status */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      {m.serialNo || 'M-'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isPaidThisMonth ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                          {t('paid')} ({activeMonth})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                          <Clock className="w-3 h-3 text-amber-700" />
                          {t('unpaid')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Name & Pledge Amount */}
                  <h3 className="text-base font-bold text-slate-900 mt-1 line-clamp-1">
                    {m.name}
                  </h3>

                  <div className="mt-2 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between">
                    <span className="text-xs text-emerald-900 font-semibold">{t('monthlyPledge')}:</span>
                    <span className="text-base font-black text-emerald-800 font-mono">
                      {formatMoney(m.monthlyPledge)}
                    </span>
                  </div>

                  {/* Contact & Address */}
                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    {m.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono font-medium">{m.phone}</span>
                      </div>
                    )}
                    {m.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="line-clamp-1">{m.address}</span>
                      </div>
                    )}
                    {m.notes && (
                      <p className="text-[11px] text-slate-500 italic bg-slate-50 p-1.5 rounded mt-1">
                        "{m.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {/* Quick collect button */}
                    {isAdmin && (
                      <button
                        onClick={() => onQuickCollect(m)}
                        className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        title={t('quickCollect')}
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        <span>{t('quickCollect')}</span>
                      </button>
                    )}

                    {/* WhatsApp reminder */}
                    <button
                      onClick={() => handleSendReminder(m)}
                      className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                      title={t('sendWhatsAppReminder')}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>

                    {/* History button */}
                    <button
                      onClick={() => setSelectedMuawinForHistory(m)}
                      className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="تاریخچہ / Payment History"
                    >
                      <History className="w-4 h-4" />
                    </button>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onOpenMuawinModal(m)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title={t('edit')}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(m)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title={t('delete')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Muawin History Modal */}
      {selectedMuawinForHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {selectedMuawinForHistory.name}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {selectedMuawinForHistory.serialNo} • {t('monthlyPledge')}: {formatMoney(selectedMuawinForHistory.monthlyPledge)}
                </p>
              </div>
              <button
                onClick={() => setSelectedMuawinForHistory(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-5 max-h-[400px] overflow-y-auto">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                ماضی کی وصولیاں / Contribution History ({muawinPayments.length})
              </h4>
              {muawinPayments.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">کوئی سابقہ ریکارڈ موجود نہیں</p>
              ) : (
                <div className="space-y-2">
                  {muawinPayments.map(p => (
                    <div key={p.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-800 block">
                          {p.monthCovered ? `${t('monthCovered')}: ${p.monthCovered}` : p.date}
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono">#{p.receiptOrVoucherNo}</span>
                      </div>
                      <span className="font-mono font-bold text-emerald-700 text-sm">
                        {formatMoney(p.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 text-end">
              <button
                onClick={() => setSelectedMuawinForHistory(null)}
                className="px-4 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg"
              >
                بند کریں / Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
