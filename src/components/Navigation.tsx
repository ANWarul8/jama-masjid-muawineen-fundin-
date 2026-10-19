import React from 'react';
import { useMosque } from '../context/MosqueContext';
import { Building2, HeartHandshake, CalendarCheck } from 'lucide-react';

export type TabType = 'jama_masjid' | 'muawineen' | 'matrix';

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const { t, language, muawineen, transactions } = useMosque();

  const tabs: { id: TabType; label: string; icon: React.FC<{ className?: string }>; badge?: number | null }[] = [
    { 
      id: 'jama_masjid', 
      label: language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jamia Masjid', 
      icon: Building2,
      badge: transactions.length > 0 ? transactions.length : null
    },
    { 
      id: 'muawineen', 
      label: language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फंडिंग' : 'Muawineen Funding', 
      icon: HeartHandshake,
      badge: muawineen.length > 0 ? muawineen.length : null
    },
    { 
      id: 'matrix', 
      label: language === 'ur' ? 'ماہانہ وصولی شیٹ' : language === 'hi' ? 'महाना वसूली शीट' : 'Monthly Collection Sheet', 
      icon: CalendarCheck 
    },
  ];

  return (
    <nav className="bg-white border-b border-slate-200/80 px-4 sm:px-6 sticky top-[61px] z-20 shadow-xs no-print">
      <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-4 py-2.5 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-100' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
              {tab.badge !== null && tab.badge !== undefined && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${
                  isActive ? 'bg-emerald-900/60 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
