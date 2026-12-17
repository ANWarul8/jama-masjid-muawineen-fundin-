import React, { useState } from 'react';
import { ArrowLeft, Edit3, Menu } from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { TabType } from './Navigation';
import { FolderType } from '../types';
import { EditFolderTitleModal } from './EditFolderTitleModal';

interface FocusedFolderBarProps {
  activeTab: TabType;
  onExitFocus: () => void;
  onOpenSideDrawer: () => void;
}

export const FocusedFolderBar: React.FC<FocusedFolderBarProps> = ({
  activeTab,
  onExitFocus,
  onOpenSideDrawer,
}) => {
  const { language, getFolderTitle, isSadar, hasFinancialAccess, activeTenant, canEditFolder } = useMosque();
  const [isEditTitleModalOpen, setIsEditTitleModalOpen] = useState(false);

  const isLedgerFolder =
    activeTab === 'jama_masjid' || activeTab === 'muawineen' || activeTab === 'madrasa_nizamia';
  const currentFolder: FolderType = isLedgerFolder ? activeTab : 'jama_masjid';
  const canEditTitle = isLedgerFolder && hasFinancialAccess && (isSadar || canEditFolder(currentFolder));
  const isFinancialView =
    activeTab === 'jama_masjid' ||
    activeTab === 'muawineen' ||
    activeTab === 'madrasa_nizamia' ||
    activeTab === 'matrix' ||
    activeTab === 'settings';

  const title = (() => {
    if (activeTab === 'home') {
      return language === 'ur' ? 'ہوم پورٹل' : language === 'hi' ? 'होम पोर्टल' : 'Home Portal';
    }
    if (activeTab === 'shopping') {
      return language === 'ur' ? 'شاپنگ اسٹور' : language === 'hi' ? 'शॉपिंग स्टोर' : 'Shopping Store';
    }
    if (activeTab === 'meeting') {
      return language === 'ur'
        ? 'گروپ ویڈیو میٹنگ'
        : language === 'hi'
          ? 'ग्रुप वीडियो मीटिंग'
          : 'Group Video Meeting';
    }
    if (activeTab === 'hadith') {
      return language === 'ur'
        ? 'احادیثِ مبارکہ و فضائلِ نماز'
        : language === 'hi'
          ? 'हदीस संग्रह व नमाज़ की फ़ज़ीलतें'
          : 'Hadith Collection';
    }
    if (activeTab === 'cash_book') {
      return language === 'ur'
        ? 'ماہانہ کیش بک (کھلا کھاتہ)'
        : language === 'hi'
          ? 'मासिक कैश बुक'
          : 'Monthly Cash Book';
    }
    if (activeTab === 'matrix') {
      return language === 'ur'
        ? 'ماہانہ وصولی شیٹ'
        : language === 'hi'
          ? 'मासिक वसूली शीट'
          : 'Monthly Collection Sheet';
    }
    if (activeTab === 'settings') {
      return language === 'ur'
        ? 'ترتیبات، یو پی آئی و کیو آر'
        : language === 'hi'
          ? 'तरतीबात, यूपीआई व क्यूआर'
          : 'Tartibat, UPI & QR';
    }
    if (activeTab === 'app_settings') {
      return language === 'ur'
        ? 'سیٹنگز فولڈر'
        : language === 'hi'
          ? 'सेटिंग्स फ़ोल्डर'
          : 'Settings Folder';
    }
    return getFolderTitle(currentFolder);
  })();

  return (
    <>
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 h-14 flex items-center justify-between gap-2 shadow-2xs no-print">
        <button
          type="button"
          onClick={onExitFocus}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title={language === 'ur' ? 'واپس مین اسکرین پر جائیں' : 'Back to Home Screen'}
        >
          <ArrowLeft className={`w-4 h-4 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
          <span>{language === 'ur' ? 'واپس' : language === 'hi' ? 'वापस' : 'Home'}</span>
        </button>

        <div className="flex items-center justify-center gap-1.5 min-w-0 px-2">
          <h1 className="text-sm sm:text-base font-black text-slate-900 truncate">{title}</h1>
          {isFinancialView && hasFinancialAccess && activeTenant?.code && (
            <span className="hidden sm:inline-block text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded shrink-0">
              {activeTenant.code}
            </span>
          )}
          {canEditTitle && (
            <button
              type="button"
              onClick={() => setIsEditTitleModalOpen(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer shrink-0"
              title={language === 'ur' ? 'عنوان ایڈٹ کریں' : 'Edit Title'}
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenSideDrawer}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Menu className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{language === 'ur' ? 'مینو' : language === 'hi' ? 'मेन्यू' : 'Menu'}</span>
        </button>
      </div>

      {isLedgerFolder && (
        <EditFolderTitleModal
          isOpen={isEditTitleModalOpen}
          onClose={() => setIsEditTitleModalOpen(false)}
          folder={currentFolder}
        />
      )}
    </>
  );
};
