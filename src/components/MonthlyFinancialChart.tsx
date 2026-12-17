import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Transaction, Language } from '../types';
import {
  BarChart3,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Info
} from 'lucide-react';

interface MonthlyFinancialChartProps {
  transactions: Transaction[];
  language: Language;
  formatMoney: (amount: number) => string;
  folderTitle?: string;
}

interface MonthlyDataPoint {
  monthKey: string;     // YYYY-MM
  label: string;        // Formatted localized label e.g. "Oct 2026" / "اکتوبر 2026"
  income: number;
  expense: number;
  net: number;
  incomeCount: number;
  expenseCount: number;
}

const URDU_MONTHS: { [key: string]: string } = {
  '01': 'جنوری',
  '02': 'فروری',
  '03': 'مارچ',
  '04': 'اپریل',
  '05': 'مئی',
  '06': 'جون',
  '07': 'جولائی',
  '08': 'اگست',
  '09': 'ستمبر',
  '10': 'اکتوبر',
  '11': 'نومبر',
  '12': 'دسمبر'
};

const HINDI_MONTHS: { [key: string]: string } = {
  '01': 'जनवरी',
  '02': 'फ़रवरी',
  '03': 'मार्च',
  '04': 'अप्रैल',
  '05': 'मई',
  '06': 'जून',
  '07': 'जुलाई',
  '08': 'अगस्त',
  '09': 'सितम्बर',
  '10': 'अक्टूबर',
  '11': 'नवम्बर',
  '12': 'दिसम्बर'
};

const EN_MONTHS: { [key: string]: string } = {
  '01': 'Jan',
  '02': 'Feb',
  '03': 'Mar',
  '04': 'Apr',
  '05': 'May',
  '06': 'Jun',
  '07': 'Jul',
  '08': 'Aug',
  '09': 'Sep',
  '10': 'Oct',
  '11': 'Nov',
  '12': 'Dec'
};

export const MonthlyFinancialChart: React.FC<MonthlyFinancialChartProps> = ({
  transactions,
  language,
  formatMoney,
  folderTitle
}) => {
  const [rangeMonths, setRangeMonths] = useState<number>(6); // 6, 12, or all
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  // Group transactions by YYYY-MM
  const chartData = useMemo(() => {
    const monthMap: { [key: string]: { income: number; expense: number; incomeCount: number; expenseCount: number } } = {};

    // Determine current month and build a window of past months
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1; // 1-12

    // Populate all months in range (default 6 or 12) so chart shows continuous timeline
    const monthsToGenerate = rangeMonths === 0 ? 12 : rangeMonths;
    for (let i = monthsToGenerate - 1; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - 1 - i, 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const key = `${y}-${m}`;
      monthMap[key] = { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
    }

    // Accumulate transactions
    transactions.forEach(tx => {
      if (!tx.date) return;
      const monthKey = tx.date.slice(0, 7); // YYYY-MM
      if (!monthMap[monthKey]) {
        // If range is 'all' (rangeMonths === 0) or older months exist and user chooses all
        if (rangeMonths === 0) {
          monthMap[monthKey] = { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
        } else {
          return; // Outside selected recent window
        }
      }

      const amt = Number(tx.amount || 0);
      if (tx.type === 'income') {
        monthMap[monthKey].income += amt;
        monthMap[monthKey].incomeCount += 1;
      } else {
        monthMap[monthKey].expense += amt;
        monthMap[monthKey].expenseCount += 1;
      }
    });

    // Format keys into sorted array
    const sortedKeys = Object.keys(monthMap).sort();
    const result: MonthlyDataPoint[] = sortedKeys.map(key => {
      const [year, month] = key.split('-');
      let label = `${EN_MONTHS[month] || month} '${year.slice(2)}`;
      if (language === 'ur') {
        label = `${URDU_MONTHS[month] || month} ${year}`;
      } else if (language === 'hi') {
        label = `${HINDI_MONTHS[month] || month} ${year}`;
      }

      const item = monthMap[key];
      return {
        monthKey: key,
        label,
        income: item.income,
        expense: item.expense,
        net: item.income - item.expense,
        incomeCount: item.incomeCount,
        expenseCount: item.expenseCount
      };
    });

    return result;
  }, [transactions, rangeMonths, language]);

  // Overall calculations for the displayed range
  const summary = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    chartData.forEach(d => {
      totalIncome += d.income;
      totalExpense += d.expense;
    });
    return {
      totalIncome,
      totalExpense,
      net: totalIncome - totalExpense
    };
  }, [chartData]);

  // Custom Tooltip component for Recharts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload as MonthlyDataPoint;
      return (
        <div className="bg-slate-900/95 backdrop-blur-sm text-white p-3.5 rounded-xl shadow-xl border border-slate-700/80 text-xs min-w-[190px]">
          <div className="font-bold text-slate-200 border-b border-slate-700/80 pb-1.5 mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              {label}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {dataPoint.monthKey}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                {language === 'ur' ? 'کل آمد' : language === 'hi' ? 'कुल आमद' : 'Income'}:
              </span>
              <span className="font-mono font-bold text-emerald-300">
                +{formatMoney(dataPoint.income)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-rose-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                {language === 'ur' ? 'کل خرچ' : language === 'hi' ? 'कुल ख़र्च' : 'Expense'}:
              </span>
              <span className="font-mono font-bold text-rose-300">
                -{formatMoney(dataPoint.expense)}
              </span>
            </div>

            <div className="pt-1.5 mt-1 border-t border-slate-800 flex items-center justify-between font-bold">
              <span className="text-slate-300">
                {language === 'ur' ? 'ماہانہ بچت / میزان' : language === 'hi' ? 'मासिक बाक़ी' : 'Net'}:
              </span>
              <span className={`font-mono ${dataPoint.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {dataPoint.net >= 0 ? '+' : ''}{formatMoney(dataPoint.net)}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden transition-all">
      {/* Header with Title and Controls */}
      <div className="p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-linear-to-r from-slate-50 via-white to-emerald-50/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-xs">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                {language === 'ur' 
                  ? 'ماہانہ آمدنی بنام اخراجات گراف' 
                  : language === 'hi' 
                    ? 'मासिक आमद बनाम ख़र्च चार्ट' 
                    : 'Monthly Income vs Expense Visualizer'}
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Recharts Live
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {language === 'ur' 
                ? `${folderTitle ? folderTitle + ' کا ' : ''}ماہانہ موازنہ اور مالیاتی جائزہ`
                : language === 'hi' 
                  ? `${folderTitle ? folderTitle + ' का ' : ''}महीनेवार आय-व्यय तुलनात्मक विवरण`
                  : `${folderTitle ? folderTitle + ' — ' : ''}Comparative financial trends & monthly balance overview`}
            </p>
          </div>
        </div>

        {/* Range Selector & Collapse Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setRangeMonths(6)}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                rangeMonths === 6
                  ? 'bg-white text-slate-900 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'ur' ? '6 ماہ' : language === 'hi' ? '6 माह' : '6 Months'}
            </button>
            <button
              onClick={() => setRangeMonths(12)}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                rangeMonths === 12
                  ? 'bg-white text-slate-900 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'ur' ? '12 ماہ' : language === 'hi' ? '12 माह' : '12 Months'}
            </button>
            <button
              onClick={() => setRangeMonths(0)}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                rangeMonths === 0
                  ? 'bg-white text-slate-900 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {language === 'ur' ? 'تمام' : language === 'hi' ? 'सभी' : 'All'}
            </button>
          </div>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            title={isCollapsed ? 'Expand' : 'Collapse'}
            aria-label="Toggle chart visibility"
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Chart Body */}
      {!isCollapsed && (
        <div className="p-4 sm:p-5 space-y-4">
          
          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-600"></div>
                <span className="text-xs font-bold text-emerald-950">
                  {language === 'ur' ? 'منتخب مدت کی آمد' : language === 'hi' ? 'अवधि कुल आमद' : 'Period Income'}
                </span>
              </div>
              <span className="font-mono font-black text-sm text-emerald-900">
                +{formatMoney(summary.totalIncome)}
              </span>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-rose-50/70 border border-rose-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-600"></div>
                <span className="text-xs font-bold text-rose-950">
                  {language === 'ur' ? 'منتخب مدت کا خرچ' : language === 'hi' ? 'अवधि कुल ख़र्च' : 'Period Expense'}
                </span>
              </div>
              <span className="font-mono font-black text-sm text-rose-900">
                -{formatMoney(summary.totalExpense)}
              </span>
            </div>

            <div className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between ${
              summary.net >= 0 
                ? 'bg-emerald-50/40 border-emerald-300' 
                : 'bg-rose-50/40 border-rose-300'
            }`}>
              <div className="flex items-center gap-2">
                <TrendingUp className={`w-3.5 h-3.5 ${summary.net >= 0 ? 'text-emerald-700' : 'text-rose-700'}`} />
                <span className="text-xs font-bold text-slate-800">
                  {language === 'ur' ? 'خالص بچت (میزان)' : language === 'hi' ? 'शुद्ध बाक़ी (बैलेंस)' : 'Period Net Balance'}
                </span>
              </div>
              <span className={`font-mono font-black text-sm ${
                summary.net >= 0 ? 'text-emerald-900' : 'text-rose-700'
              }`}>
                {summary.net >= 0 ? '+' : ''}{formatMoney(summary.net)}
              </span>
            </div>
          </div>

          {/* Recharts BarChart Canvas */}
          <div className="w-full h-[280px] sm:h-[320px] pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
                barGap={4}
                barCategoryGap="25%"
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                  tickLine={false}
                  axisLine={{ stroke: '#cbd5e1' }}
                  dy={8}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'monospace' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => {
                    if (val >= 100000) return `${(val / 1000).toFixed(0)}k`;
                    if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
                    return `${val}`;
                  }}
                  dx={-5}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  height={32}
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => {
                    let text = value;
                    if (value === 'income') {
                      text = language === 'ur' ? 'آمدنی (Income)' : language === 'hi' ? 'आमद (Income)' : 'Income';
                    } else if (value === 'expense') {
                      text = language === 'ur' ? 'اخراجات (Expense)' : language === 'hi' ? 'ख़र्च (Expense)' : 'Expense';
                    }
                    return <span className="text-xs font-bold text-slate-700 mx-1">{text}</span>;
                  }}
                />
                {/* Income Bar (Emerald) */}
                <Bar
                  dataKey="income"
                  name="income"
                  fill="#059669" // emerald-600
                  radius={[6, 6, 0, 0]}
                  maxBarSize={38}
                />
                {/* Expense Bar (Rose) */}
                <Bar
                  dataKey="expense"
                  name="expense"
                  fill="#e11d48" // rose-600
                  radius={[6, 6, 0, 0]}
                  maxBarSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Footer Helpful Insight Note */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400" />
              {language === 'ur'
                ? 'کسی بھی مہینے کے کالم پر ماؤس یا ٹچ کر کے تفصیلی آمد، خرچ اور خالص میزان دیکھیں۔'
                : language === 'hi'
                  ? 'किसी भी महीने के बार पर होवर या टैप करके कुल आमद, ख़र्च व बाक़ी देखें।'
                  : 'Hover or tap on any monthly bar to inspect detailed breakdown and net balance.'}
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              {chartData.length} {language === 'ur' ? 'مہینے' : language === 'hi' ? 'माह' : 'months'}
            </span>
          </div>

        </div>
      )}
    </div>
  );
};
