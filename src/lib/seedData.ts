import { collection, doc, writeBatch, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { MosqueSettings, Muawin, Transaction } from '../types';

export const initialMosqueSettings: MosqueSettings = {
  mosqueNameUrdu: 'جامع مسجد',
  mosqueNameHindi: 'जामा मस्जिद',
  mosqueNameEnglish: 'Jamia Masjid',
  address: '',
  phone: '',
  defaultCurrency: 'INR',
  treasurerName: 'خزانچی / Treasurer',
  presidentName: 'صدر / President',
  updatedAt: new Date().toISOString()
};

export const sampleMuawineen: Omit<Muawin, 'id'>[] = [
  {
    serialNo: 'M-101',
    name: 'حاجی محمد اسلم صاحب (Haji M. Aslam)',
    phone: '9876543201',
    address: 'محلہ چونگی نمبر 4، مین روڈ',
    monthlyPledge: 2000,
    pledgeInterval: 'monthly',
    status: 'active',
    joinDate: '2025-01-01',
    notes: 'باقاعدہ ہر ماہ کی یکم تاریخ کو تعاون کرتے ہیں',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    serialNo: 'M-102',
    name: 'ڈاکٹر طارق محمود صاحب (Dr. Tariq Mahmood)',
    phone: '9876543202',
    address: 'سول لائنز، نزد کلینک',
    monthlyPledge: 5000,
    pledgeInterval: 'monthly',
    status: 'active',
    joinDate: '2025-01-15',
    notes: 'آن لائن یو پی آئی کے ذریعے ادائیگی',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    serialNo: 'M-103',
    name: 'محمد سلمان بھائی (Mohammad Salman)',
    phone: '9876543203',
    address: 'محلہ مسجد، مکان نمبر 14',
    monthlyPledge: 1000,
    pledgeInterval: 'monthly',
    status: 'active',
    joinDate: '2025-02-01',
    notes: 'نقد ادائیگی خزانچی کے پاس',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    serialNo: 'M-104',
    name: 'جناب آفتاب خان صاحب (Aftab Khan)',
    phone: '9876543204',
    address: 'نئی بستی، گلی نمبر 2',
    monthlyPledge: 1500,
    pledgeInterval: 'monthly',
    status: 'active',
    joinDate: '2025-03-01',
    notes: 'ماہانہ امداد',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    serialNo: 'M-105',
    name: 'ماسٹر نسیم اختر صاحب (Master Naseem)',
    phone: '9876543205',
    address: 'اساتذہ کالونی',
    monthlyPledge: 500,
    pledgeInterval: 'monthly',
    status: 'active',
    joinDate: '2025-01-10',
    notes: 'ہر ماہ باقاعدگی سے',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    serialNo: 'M-106',
    name: 'حاجی زبیر احمد صاحب (Haji Zubair Ahmad)',
    phone: '9876543206',
    address: 'کپڑا مارکیٹ، نزد چوک',
    monthlyPledge: 3000,
    pledgeInterval: 'monthly',
    status: 'active',
    joinDate: '2025-01-05',
    notes: 'بینک ٹرانسفر',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export async function seedSampleData() {
  try {
    const batch = writeBatch(db);

    // 1. Settings
    const settingsRef = doc(db, 'mosque_settings', 'general');
    batch.set(settingsRef, initialMosqueSettings, { merge: true });

    // 2. Muawineen
    const muawinIds: string[] = [];
    sampleMuawineen.forEach((m, idx) => {
      const muawinDocRef = doc(collection(db, 'muawineen'));
      muawinIds.push(muawinDocRef.id);
      batch.set(muawinDocRef, {
        ...m,
        id: muawinDocRef.id
      });
    });

    // 3. Transactions (Current Month Income & Expenses)
    const currentMonth = new Date().toISOString().slice(0, 7); // e.g. "2026-10"
    const today = new Date().toISOString().slice(0, 10);

    // Helper to get past dates (YYYY-MM-DD)
    const getPastDate = (monthsAgo: number, day: number) => {
      const d = new Date();
      d.setMonth(d.getMonth() - monthsAgo);
      d.setDate(day);
      return d.toISOString().slice(0, 10);
    };

    const prevMonth1 = getPastDate(1, 15).slice(0, 7);
    const prevMonth2 = getPastDate(2, 15).slice(0, 7);

    const sampleTransactions: Omit<Transaction, 'id'>[] = [
      // Previous Month (M-1) Jama Masjid records
      {
        folder: 'jama_masjid',
        type: 'income',
        fundBucket: 'general',
        category: 'cat_jumuah_box',
        amount: 18200,
        date: getPastDate(1, 8),
        paymentMode: 'cash',
        donorOrPayeeName: 'نمازیان جامع مسجد (جمعہ چندہ بکس)',
        receiptOrVoucherNo: 'REC-2026-091',
        notes: 'جمعہ چندہ بکس آمد',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        folder: 'jama_masjid',
        type: 'income',
        fundBucket: 'construction',
        category: 'cat_construction_donation',
        amount: 30000,
        date: getPastDate(1, 12),
        paymentMode: 'bank_transfer',
        donorOrPayeeName: 'سیٹھ محمد امین صاحب (تعمیراتی امداد)',
        receiptOrVoucherNo: 'REC-2026-092',
        notes: 'مسجد مینار مرمت فنڈ',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        folder: 'jama_masjid',
        type: 'expense',
        fundBucket: 'general',
        category: 'cat_imam_honorarium',
        amount: 20000,
        date: getPastDate(1, 28),
        paymentMode: 'cash',
        donorOrPayeeName: 'حضرت مولانا محمد قاسم صاحب (امام مسجد)',
        receiptOrVoucherNo: 'VCH-2026-041',
        notes: 'ماہانہ مشاہرہ برائے امام صاحب',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        folder: 'jama_masjid',
        type: 'expense',
        fundBucket: 'general',
        category: 'cat_muezzin_honorarium',
        amount: 14000,
        date: getPastDate(1, 28),
        paymentMode: 'cash',
        donorOrPayeeName: 'حافظ قاری عبد السمیع (مؤذن و خادم)',
        receiptOrVoucherNo: 'VCH-2026-042',
        notes: 'ماہانہ مشاہرہ برائے مؤذن صاحب',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        folder: 'jama_masjid',
        type: 'expense',
        fundBucket: 'utilities',
        category: 'cat_electricity_bill',
        amount: 5900,
        date: getPastDate(1, 18),
        paymentMode: 'upi_online',
        donorOrPayeeName: 'محکمہ بجلی (Electricity Board)',
        receiptOrVoucherNo: 'VCH-2026-043',
        notes: 'بجلی بل ادائیگی آن لائن',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      // Previous Month 2 (M-2) Jama Masjid records
      {
        folder: 'jama_masjid',
        type: 'income',
        fundBucket: 'general',
        category: 'cat_jumuah_box',
        amount: 16400,
        date: getPastDate(2, 6),
        paymentMode: 'cash',
        donorOrPayeeName: 'نمازیان جامع مسجد (جمعہ چندہ)',
        receiptOrVoucherNo: 'REC-2026-081',
        notes: 'جمعہ چندہ بکس آمد',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        folder: 'jama_masjid',
        type: 'expense',
        fundBucket: 'general',
        category: 'cat_imam_honorarium',
        amount: 20000,
        date: getPastDate(2, 28),
        paymentMode: 'cash',
        donorOrPayeeName: 'حضرت مولانا محمد قاسم صاحب (امام مسجد)',
        receiptOrVoucherNo: 'VCH-2026-031',
        notes: 'ماہانہ مشاہرہ امام صاحب',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        folder: 'jama_masjid',
        type: 'expense',
        fundBucket: 'utilities',
        category: 'cat_electricity_bill',
        amount: 6200,
        date: getPastDate(2, 20),
        paymentMode: 'upi_online',
        donorOrPayeeName: 'محکمہ بجلی (Electricity Board)',
        receiptOrVoucherNo: 'VCH-2026-032',
        notes: 'بجلی بل آن لائن',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        type: 'income',
        fundBucket: 'general',
        category: 'cat_muawin_pledge',
        amount: 2000,
        date: today,
        paymentMode: 'cash',
        donorOrPayeeName: 'حاجی محمد اسلم صاحب (Haji M. Aslam)',
        muawinId: muawinIds[0],
        monthCovered: currentMonth,
        receiptOrVoucherNo: 'REC-2026-101',
        notes: `ماہ ${currentMonth} کا معاونین فنڈ وصول ہوا`,
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        type: 'income',
        fundBucket: 'general',
        category: 'cat_muawin_pledge',
        amount: 5000,
        date: today,
        paymentMode: 'upi_online',
        donorOrPayeeName: 'ڈاکٹر طارق محمود صاحب (Dr. Tariq Mahmood)',
        muawinId: muawinIds[1],
        monthCovered: currentMonth,
        receiptOrVoucherNo: 'REC-2026-102',
        notes: `گوگل پے / یو پی آئی رسید`,
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        type: 'income',
        fundBucket: 'general',
        category: 'cat_jumuah_box',
        amount: 14850,
        date: today,
        paymentMode: 'cash',
        donorOrPayeeName: 'نمازیان جامع مسجد (جمعہ چندہ بکس)',
        receiptOrVoucherNo: 'REC-2026-103',
        notes: 'بعد نماز جمعہ چندہ بکس سے برآمد رقم گنتی کے بعد',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        type: 'income',
        fundBucket: 'construction',
        category: 'cat_construction_donation',
        amount: 25000,
        date: today,
        paymentMode: 'bank_transfer',
        donorOrPayeeName: 'حاجی زبیر احمد صاحب (تعمیراتی چندہ)',
        receiptOrVoucherNo: 'REC-2026-104',
        notes: 'وضو خانہ اور سیڑھیوں کی تعمیر نو کیلئے عطیہ',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        type: 'expense',
        fundBucket: 'general',
        category: 'cat_imam_honorarium',
        amount: 20000,
        date: today,
        paymentMode: 'cash',
        donorOrPayeeName: 'حضرت مولانا محمد قاسم صاحب (امام مسجد)',
        receiptOrVoucherNo: 'VCH-2026-051',
        notes: `ماہانہ مشاہرہ برائے ماہ ${currentMonth}`,
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        type: 'expense',
        fundBucket: 'general',
        category: 'cat_muezzin_honorarium',
        amount: 14000,
        date: today,
        paymentMode: 'cash',
        donorOrPayeeName: 'حافظ قاری عبد السمیع (مؤذن و خادم مسجد)',
        receiptOrVoucherNo: 'VCH-2026-052',
        notes: `ماہانہ مشاہرہ برائے ماہ ${currentMonth}`,
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        type: 'expense',
        fundBucket: 'utilities',
        category: 'cat_electricity_bill',
        amount: 6840,
        date: today,
        paymentMode: 'upi_online',
        donorOrPayeeName: 'محکمہ بجلی (Electricity Board)',
        receiptOrVoucherNo: 'VCH-2026-053',
        notes: 'مسجد کا ماہانہ بجلی بل ادائیگی آن لائن',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        type: 'expense',
        fundBucket: 'general',
        category: 'cat_cleaning_supplies',
        amount: 1650,
        date: today,
        paymentMode: 'cash',
        donorOrPayeeName: 'مدینہ جنرل اسٹور (صفائی سامان)',
        receiptOrVoucherNo: 'VCH-2026-054',
        notes: 'فینائل، سرف، جھاڑو، خوشبو و صابن برائے وضو خانہ',
        recordedBy: 'حاجی عبد الرشید (خزانچی)',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    sampleTransactions.forEach(t => {
      const txDocRef = doc(collection(db, 'transactions'));
      batch.set(txDocRef, {
        ...t,
        id: txDocRef.id
      });
    });

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_data');
    return false;
  }
}
