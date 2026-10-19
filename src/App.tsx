import React, { useState } from 'react';
import { MosqueProvider, useMosque } from './context/MosqueContext';
import { Header } from './components/Header';
import { Navigation, TabType } from './components/Navigation';
import { UnifiedFolderView } from './components/UnifiedFolderView';
import { MonthlyMatrixView } from './components/MonthlyMatrixView';
import { SimpleEntryModal } from './components/SimpleEntryModal';
import { ReceiptModal } from './components/ReceiptModal';
import { KhazanchiLoginModal } from './components/KhazanchiLoginModal';
import { Transaction, TransactionType, FolderType, Muawin } from './types';
import confetti from 'canvas-confetti';

const MainLayout: React.FC = () => {
  const { language, isAdmin } = useMosque();

  // Active folder: 'jama_masjid' | 'muawineen' | 'matrix'
  const [activeTab, setActiveTab] = useState<TabType>('jama_masjid');

  // Simple Entry Modal state
  const [isEntryModalOpen, setIsEntryModalOpen] = useState<boolean>(false);
  const [entryModalFolder, setEntryModalFolder] = useState<FolderType>('jama_masjid');
  const [entryModalType, setEntryModalType] = useState<TransactionType>('income');
  const [entryToEdit, setEntryToEdit] = useState<Transaction | null>(null);

  // Khazanchi Login Modal state
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  // Receipt Modal state
  const [activeReceiptTx, setActiveReceiptTx] = useState<Transaction | null>(null);

  const handleOpenEntry = (folder: FolderType, type: TransactionType, editTx?: Transaction) => {
    if (!isAdmin) {
      setIsLoginModalOpen(true);
      return;
    }
    setEntryModalFolder(folder);
    setEntryModalType(type);
    setEntryToEdit(editTx || null);
    setIsEntryModalOpen(true);
  };

  const handleOpenReceipt = (tx: Transaction) => {
    setActiveReceiptTx(tx);
  };

  const handleEntrySuccess = (tx: Transaction) => {
    if (tx.type === 'income') {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 }
        });
      } catch (e) {}
      setActiveReceiptTx(tx);
    }
  };

  // Quick collect handler from MonthlyMatrixView
  const handleQuickCollectFromMatrix = (m: Muawin) => {
    if (!isAdmin) {
      setIsLoginModalOpen(true);
      return;
    }
    setEntryModalFolder('muawineen');
    setEntryModalType('income');
    const dummyTx: Partial<Transaction> = {
      donorOrPayeeName: m.name,
      phone: m.phone || '',
      amount: m.monthlyPledge,
      date: new Date().toISOString().slice(0, 10),
      type: 'income',
      folder: 'muawineen'
    };
    setEntryToEdit(dummyTx as Transaction);
    setIsEntryModalOpen(true);
  };

  return (
    <div className={`min-h-screen bg-slate-50/70 text-slate-900 flex flex-col font-sans ${language === 'ur' ? 'font-urdu' : language === 'hi' ? 'font-hindi' : ''}`}>
      
      {/* Header */}
      <Header
        activeTab={activeTab}
        onOpenIncomeModal={() => handleOpenEntry(activeTab === 'muawineen' ? 'muawineen' : 'jama_masjid', 'income')}
        onOpenExpenseModal={() => handleOpenEntry(activeTab === 'muawineen' ? 'muawineen' : 'jama_masjid', 'expense')}
        onOpenMuawinModal={() => handleOpenEntry('muawineen', 'income')}
      />

      {/* Clean Navigation (जामिया मस्जिद | मुआविनीन फंडिंग | महाना वसूली शीट) */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        
        {/* 1. Folder: Jamia Masjid (Income & Expense with Auto Balance & PDF Report) */}
        {activeTab === 'jama_masjid' && (
          <UnifiedFolderView
            folder="jama_masjid"
            onOpenEntryModal={(type, editTx) => handleOpenEntry('jama_masjid', type, editTx)}
            onOpenReceipt={handleOpenReceipt}
          />
        )}

        {/* 2. Folder: Muawineen Funding (Income & Expense with Auto Balance & PDF Report) */}
        {activeTab === 'muawineen' && (
          <UnifiedFolderView
            folder="muawineen"
            onOpenEntryModal={(type, editTx) => handleOpenEntry('muawineen', type, editTx)}
            onOpenReceipt={handleOpenReceipt}
            onOpenMatrix={() => setActiveTab('matrix')}
          />
        )}

        {/* 3. Sheet: Mahana Wasooli Sheet (Monthly Collection Matrix) */}
        {activeTab === 'matrix' && (
          <MonthlyMatrixView
            onQuickCollect={handleQuickCollectFromMatrix}
            onOpenReceipt={handleOpenReceipt}
          />
        )}

      </main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-4 px-6 text-center text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-slate-800">
            {activeTab === 'muawineen' 
              ? (language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फ़ंडिंग' : 'Muawineen Funding')
              : activeTab === 'matrix'
                ? (language === 'ur' ? 'ماہانہ وصولی شیٹ (معاونین فنڈنگ)' : language === 'hi' ? 'महाना वसूली शीट (मुआविनीन फ़ंडिंग)' : 'Monthly Collection Sheet')
                : (language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jamia Masjid')}
          </p>
          <p className="font-arabic text-emerald-800 font-bold text-sm">
            جَزَاكُمُ اللَّهُ خَيْرًا
          </p>
        </div>
      </footer>

      {/* Simple 4-Field Entry Modal (Income or Expense) */}
      <SimpleEntryModal
        isOpen={isEntryModalOpen}
        onClose={() => setIsEntryModalOpen(false)}
        folder={entryModalFolder}
        initialType={entryModalType}
        entryToEdit={entryToEdit}
        onSuccess={handleEntrySuccess}
      />

      {/* Printable Receipt & Voucher Modal */}
      <ReceiptModal
        transaction={activeReceiptTx}
        onClose={() => setActiveReceiptTx(null)}
        muawin={null}
      />

      {/* Khazanchi Login Modal */}
      <KhazanchiLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />

    </div>
  );
};

export default function App() {
  return (
    <MosqueProvider>
      <MainLayout />
    </MosqueProvider>
  );
}
