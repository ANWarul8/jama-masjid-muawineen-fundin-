import React from 'react';
import { useMosque } from '../context/MosqueContext';
import { TabType } from './Navigation';
import {
  BookOpenText,
  CalendarDays,
  Languages,
  Newspaper,
  ShoppingBag,
  Building2,
  GraduationCap,
  KeyRound,
} from 'lucide-react';
import { InstantAiDockBar, type InstantAiLaunchRequest } from './InstantAiSheet';

interface BottomFolderNavProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onLogout?: () => void;
  onOpenAi?: (req?: Omit<InstantAiLaunchRequest, 'nonce'>) => void;
}

/**
 * Bottom Navigation Bar — Dedicated to all 8 Public Everyday Tabs:
 * Kitab o Hadees, Calendar, Lughat, News/Posts, Shopping Store, Namaz, CTET, and Account.
 * Financial modules, RBAC credential management, and settings live cleanly in
 * the top-right RTL Kashkol-e-Urdu hamburger drawer.
 */
export const BottomFolderNav: React.FC<BottomFolderNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenAi,
}) => {
  const { language, currentUser } = useMosque();

  const publicFolders: Array<{
    id: TabType;
    label: string;
    icon: React.FC<{ className?: string }>;
    isActive: boolean;
  }> = [
    {
      id: 'hadith',
      label:
        language === 'ur'
          ? 'کتاب و حدیث'
          : language === 'hi'
            ? 'किताब व हदीस'
            : 'Kitab o Hadees',
      icon: BookOpenText,
      isActive: activeTab === 'hadith',
    },
    {
      id: 'calendar',
      label:
        language === 'ur'
          ? 'کیلنڈر'
          : language === 'hi'
            ? 'कैलेंडर'
            : 'Calendar',
      icon: CalendarDays,
      isActive: activeTab === 'calendar',
    },
    {
      id: 'lughat_translate',
      label:
        language === 'ur'
          ? 'لغات'
          : language === 'hi'
            ? 'लुग़ात'
            : 'Lughat',
      icon: Languages,
      isActive: activeTab === 'lughat_translate',
    },
    {
      id: 'community_news',
      label:
        language === 'ur'
          ? 'نیوز/پوسٹ'
          : language === 'hi'
            ? 'न्यूज़'
            : 'News',
      icon: Newspaper,
      isActive: activeTab === 'community_news',
    },
    {
      id: 'shopping',
      label:
        language === 'ur'
          ? 'شاپنگ اسٹور'
          : language === 'hi'
            ? 'शॉपिंग स्टोर'
            : 'Store',
      icon: ShoppingBag,
      isActive: activeTab === 'shopping',
    },
    {
      id: 'public_masjid',
      label:
        language === 'ur'
          ? 'نماز'
          : language === 'hi'
            ? 'नमाज़'
            : 'Namaz',
      icon: Building2,
      isActive: activeTab === 'public_masjid',
    },
    {
      id: 'ctet',
      label:
        language === 'ur'
          ? 'CTET'
          : language === 'hi'
            ? 'CTET'
            : 'CTET',
      icon: GraduationCap,
      isActive: activeTab === 'ctet',
    },
    {
      id: 'login_more',
      label: currentUser
        ? language === 'ur'
          ? 'اکاؤنٹ'
          : language === 'hi'
            ? 'खाता'
            : 'Account'
        : language === 'ur'
          ? 'اکاؤنٹ'
          : language === 'hi'
            ? 'खाता'
            : 'Login',
      icon: KeyRound,
      isActive: activeTab === 'login_more',
    },
  ];

  return (
    <nav
      aria-label={
        language === 'ur'
          ? 'مرکزی عوامی نیویگیشن'
          : language === 'hi'
            ? 'मुख्य सार्वजनिक नेविगेशन'
            : 'Primary Public Navigation'
      }
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] pb-[env(safe-area-inset-bottom)] no-print"
    >
      {/* Instant AI Launcher Bar — Docked directly above all 8 bottom folders */}
      {onOpenAi && <InstantAiDockBar onOpenSheet={onOpenAi} />}

      <div className="max-w-5xl mx-auto grid grid-cols-8 px-0.5 sm:px-3">
        {publicFolders.map((folder) => {
          const Icon = folder.icon;
          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => onSelectTab(folder.id)}
              aria-current={folder.isActive ? 'page' : undefined}
              className={`relative min-h-[56px] flex flex-col items-center justify-center gap-0.5 px-0.5 sm:px-1 py-1.5 transition-colors cursor-pointer ${
                folder.isActive
                  ? 'text-emerald-800'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {folder.isActive && (
                <span className="absolute top-0 inset-x-1.5 sm:inset-x-3 h-[3px] rounded-b-full bg-emerald-700" />
              )}
              <span
                className={`w-7 sm:w-9 h-7 rounded-xl flex items-center justify-center transition-colors ${
                  folder.isActive ? 'bg-emerald-100/90 text-emerald-800' : 'bg-transparent'
                }`}
              >
                <Icon className="w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] shrink-0" />
              </span>
              <span
                className={`text-[9.5px] sm:text-[11px] leading-tight truncate max-w-full whitespace-nowrap ${
                  folder.isActive ? 'font-black text-emerald-900' : 'font-bold text-slate-600'
                }`}
              >
                {folder.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
