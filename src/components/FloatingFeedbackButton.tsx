import React from 'react';
import { useMosque } from '../context/MosqueContext';
import { MessageSquareHeart, Sparkles } from 'lucide-react';

interface FloatingFeedbackButtonProps {
  onClick: () => void;
}

export const FloatingFeedbackButton: React.FC<FloatingFeedbackButtonProps> = ({ onClick }) => {
  const { language } = useMosque();

  return (
    <div className="fixed bottom-5 end-5 z-40 no-print animate-in fade-in slide-in-from-bottom-3 duration-300">
      <button
        onClick={onClick}
        type="button"
        title={language === 'ur' ? 'کمیٹی کو رائے یا تجویز بھیجیں' : language === 'hi' ? 'कमेटी को राय या सुझाव भेजें' : 'Send feedback to mosque committee'}
        className="group relative flex items-center gap-2.5 bg-gradient-to-r from-emerald-800 to-emerald-700 hover:from-emerald-700 hover:to-emerald-600 text-white px-3.5 sm:px-4 py-2.5 rounded-full shadow-lg shadow-emerald-900/30 hover:shadow-xl hover:shadow-emerald-900/40 border border-emerald-400/40 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
      >
        {/* Subtle pulsing glow dot */}
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400"></span>
        </span>

        <MessageSquareHeart className="w-5 h-5 text-amber-200 group-hover:rotate-6 transition-transform" />

        <div className="flex flex-col text-start leading-tight">
          <span className="text-xs font-black tracking-tight flex items-center gap-1 text-white">
            <span>
              {language === 'ur' ? 'رائے و تجاویز' : language === 'hi' ? 'राय व सुझाव' : 'Feedback'}
            </span>
          </span>
          <span className="text-[9px] text-emerald-200 font-medium hidden sm:inline">
            {language === 'ur' ? 'کمیٹی کو ارسال کریں' : language === 'hi' ? 'कमेटी को भेजें' : 'Direct Email'}
          </span>
        </div>
      </button>
    </div>
  );
};
