import React, { useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Transaction, FundBucket, Muawin } from '../types';
import { 
  Wallet, 
  ArrowDownLeft, 
  ArrowUpRight, 
  HeartHandshake, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Printer, 
  Share2, 
  Building2, 
  Sparkles,
  ChevronRight,
  PiggyBank
} from 'lucide-react';

interface DashboardProps {
  onOpenReceipt: (tx: Transaction) => void;
  onNavigateTab: (tab: any) => void;
  onOpenIncomeModal: () => void;
  onOpenExpenseModal: () => void;
  onOpenMuawinModal: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onOpenReceipt,
  onNavigateTab,
  onOpenIncomeModal,
  onOpenExpenseModal,
  onOpenMuawinModal
}) => {
  const { 
    transactions, 
    muawineen, 
    activeMonth, 
    formatMoney, 
    t, 
    language, 
    loadSeedData,
    settings 
  } = useMosque();

  // Financial calculations
  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;

    // Bucket-wise stats
    const buckets: Record<FundBucket, { income: number; expense: number; net: number }> = {
      general: { income: 0, expense: 0, net: 0 },
      construction: { income: 0, expense: 0, net: 0 },
      zakat_sadaqah: { income: 0, expense: 0, net: 0 },
      welfare: { income: 0, expense: 0, net: 0 },
      ramadan_eid: { income: 0, expense: 0, net: 0 },
      utilities: { income: 0, expense: 0, net: 0 }
    };

    transactions.forEach(tx => {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
        if (buckets[tx.fundBucket]) {
          buckets[tx.fundBucket].income += tx.amount;
        }
      } else {
        totalExpenses += tx.amount;
        if (buckets[tx.fundBucket]) {
          buckets[tx.fundBucket].expense += tx.amount;
        }
      }
    });

    Object.keys(buckets).forEach(k => {
      const b = k as FundBucket;
      buckets[b].net = buckets[b].income - buckets[b].expense;
    });

    // Muawineen progress for active month
    const activeMuawineen = muawineen.filter(m => m.status === 'active');
    const targetMonthlyPledge = activeMuawineen.reduce((sum, m) => sum + (m.monthlyPledge || 0), 0);

    // Paid this month
    const muawinIncomeTxsThisMonth = transactions.filter(
      tx => tx.type === 'income' && 
      (tx.category === 'cat_muawin_pledge' || tx.muawinId) &&
      (tx.monthCovered === activeMonth || (tx.date && tx.date.startsWith(activeMonth)))
    );

    const collectedThisMonth = muawinIncomeTxsThisMonth.reduce((sum, tx) => sum + tx.amount, 0);
    
    // Unique muawineen who paid this month
    const paidMuawinIds = new Set<string>();
    muawinIncomeTxsThisMonth.forEach(tx => {
      if (tx.muawinId) paidMuawinIds.add(tx.muawinId);
    });

    const paidCount = paidMuawinIds.size;
    const pendingCount = Math.max(0, activeMuawineen.length - paidCount);
    const collectionPercentage = targetMonthlyPledge > 0 
      ? Math.min(100, Math.round((collectedThisMonth / targetMonthlyPledge) * 100)) 
      : 0;

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      buckets,
      targetMonthlyPledge,
      collectedThisMonth,
      paidCount,
      pendingCount,
      collectionPercentage,
      activeMuawineenCount: activeMuawineen.length
    };
  }, [transactions, muawineen, activeMonth]);

  const recentTransactions = transactions.slice(0, 7);

  return (
    <div className="space-y-6">
      
      {/* Islamic Top Welcome Banner */}
      <div className="bg-linear-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.25)_0,transparent_70%)] pointer-events-none"></div>
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-arabic text-emerald-200 text-sm font-bold tracking-wider mb-1">
              {t('bismillah')}
            </p>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              {language === 'ur' 
                ? (settings.mosqueNameUrdu || settings.mosqueNameEnglish)
                : language === 'hi' 
                  ? (settings.mosqueNameHindi || settings.mosqueNameEnglish)
                  : settings.mosqueNameEnglish}
            </h2>
            <p className="text-emerald-100/90 text-xs mt-1">
              {t('appSubtitle')} • {t('selectMonth')}: <strong className="font-mono bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">{activeMonth}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenIncomeModal}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>{t('recordIncome')}</span>
            </button>
            <button
              onClick={onOpenExpenseModal}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>{t('recordExpense')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Main Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Net Balance */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('totalBalance')}
            </span>
            <div className={`p-2.5 rounded-xl ${stats.netBalance >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className={`text-2xl sm:text-3xl font-black font-mono tracking-tight block ${
              stats.netBalance >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}>
              {formatMoney(stats.netBalance)}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 inline-flex items-center gap-1">
              <PiggyBank className="w-3.5 h-3.5 text-emerald-600" />
              {t('allUsersSynced')}
            </span>
          </div>
        </div>

        {/* Card 2: Total Income */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('totalIncome')}
            </span>
            <div className="p-2.5 rounded-xl bg-teal-100 text-teal-700">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-slate-900 block">
              {formatMoney(stats.totalIncome)}
            </span>
            <span className="text-[11px] text-emerald-700 font-medium mt-1 inline-flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              {transactions.filter(t => t.type === 'income').length} {t('records')}
            </span>
          </div>
        </div>

        {/* Card 3: Total Expenses */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('totalExpenses')}
            </span>
            <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-slate-900 block">
              {formatMoney(stats.totalExpenses)}
            </span>
            <span className="text-[11px] text-rose-600 font-medium mt-1 inline-flex items-center gap-1">
              {transactions.filter(t => t.type === 'expense').length} {t('voucherTitle')}
            </span>
          </div>
        </div>

        {/* Card 4: Muawineen Funding Progress */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs relative overflow-hidden group cursor-pointer hover:border-emerald-300 transition-all"
             onClick={() => onNavigateTab('matrix')}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('navMuawineen')} ({activeMonth})
            </span>
            <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700">
              <HeartHandshake className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xl sm:text-2xl font-black font-mono text-slate-900">
                {formatMoney(stats.collectedThisMonth)}
              </span>
              <span className="text-xs font-bold text-indigo-700 font-mono">
                {stats.collectionPercentage}%
              </span>
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
              <div 
                className="bg-linear-to-r from-indigo-500 to-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${stats.collectionPercentage}%` }}
              ></div>
            </div>

            <div className="flex justify-between items-center text-[10px] text-slate-500 mt-2">
              <span className="text-emerald-700 font-bold">{stats.paidCount} {t('paid')}</span>
              <span className="text-amber-700 font-bold">{stats.pendingCount} {t('unpaid')}</span>
              <span>{t('muawineenTarget')}: {formatMoney(stats.targetMonthlyPledge)}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Fund Buckets Breakdown (Dedicated Mosque Accounts) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-700" />
              {t('fundBucket')} ({t('bucket_general')} & {t('bucket_construction')})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              مسجد کے مختلف کھاتوں کی علیحدہ علیحدہ مالی تفصیلات
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('reports')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
          >
            <span>{t('navReports')}</span>
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(Object.keys(stats.buckets) as FundBucket[]).map((bucketKey) => {
            const b = stats.buckets[bucketKey];
            return (
              <div 
                key={bucketKey}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-emerald-50/40 hover:border-emerald-200 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-800">
                    {t(`bucket_${bucketKey}` as any)}
                  </span>
                  <span className={`text-xs font-mono font-black ${b.net >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {formatMoney(b.net)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200/60 font-mono">
                  <span className="text-teal-700">+{formatMoney(b.income)}</span>
                  <span className="text-rose-600">-{formatMoney(b.expense)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions & Quick Actions */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-700" />
              {t('navIncome')} & {t('navExpenses')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              حالیہ اندراجات مع رسید اور واؤچر
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigateTab('income')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              {t('all')} {t('navIncome')}
            </button>
            <span className="text-slate-300">•</span>
            <button
              onClick={() => onNavigateTab('expenses')}
              className="text-xs font-bold text-rose-700 hover:text-rose-800 cursor-pointer"
            >
              {t('all')} {t('navExpenses')}
            </button>
          </div>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <FileText className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">ابھی کوئی لین دین درج نہیں ہوا</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              آمدنی یا خرچ درج کریں، یا مسجد کا نمونہ ڈیٹا لوڈ کریں۔
            </p>
            <button
              onClick={loadSeedData}
              className="mt-4 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {t('loadDemoData')}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 overflow-x-auto">
            {recentTransactions.map((tx) => {
              const isInc = tx.type === 'income';
              return (
                <div 
                  key={tx.id}
                  className="py-3 px-2 flex items-center justify-between gap-4 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2 rounded-xl shrink-0 ${isInc ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {isInc ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {tx.donorOrPayeeName}
                        </span>
                        <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded shrink-0">
                          {tx.receiptOrVoucherNo}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span>{t(tx.category as any) || tx.category}</span>
                        <span>•</span>
                        <span>{tx.date}</span>
                        <span>•</span>
                        <span className="text-slate-400">{t(`mode_${tx.paymentMode}` as any)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-base font-bold font-mono ${isInc ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {isInc ? '+' : '-'}{formatMoney(tx.amount)}
                    </span>
                    <button
                      onClick={() => onOpenReceipt(tx)}
                      className="p-2 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                      title={isInc ? t('printReceipt') : t('printVoucher')}
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
