import React, { useState, useRef, useEffect } from 'react';
import { useMosque } from '../context/MosqueContext';
import {
  Wifi,
  WifiOff,
  Cloud,
  CloudOff,
  CloudUpload,
  RefreshCw,
  AlertTriangle,
  Clock,
  ChevronDown,
  X,
  CheckCircle2,
} from 'lucide-react';

export const CloudStatusIndicator: React.FC = () => {
  const {
    isOnline,
    hasPendingWrites,
    isFromCache,
    syncStatus,
    lastSyncTime,
    language,
    t,
  } = useMosque();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Resolve visual appearance for the trigger button
  const getTriggerConfig = () => {
    if (!isOnline || syncStatus === 'offline' || syncStatus === 'pending') {
      if (hasPendingWrites || syncStatus === 'pending') {
        return {
          containerClass:
            'bg-amber-950/90 border-amber-400/60 text-amber-100 hover:border-amber-300',
          networkIcon: <WifiOff className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
          cloudIcon: <CloudUpload className="w-3.5 h-3.5 text-amber-300 shrink-0" />,
          primaryLabel: t('internetOffline'),
          secondaryLabel: t('cloudPendingShort'),
          secondaryTextClass: 'text-amber-300',
        };
      }
      return {
        containerClass:
          'bg-rose-950/85 border-rose-500/50 text-rose-100 hover:border-rose-400/80',
        networkIcon: <WifiOff className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
        cloudIcon: <CloudOff className="w-3.5 h-3.5 text-rose-300 shrink-0" />,
        primaryLabel: t('internetOffline'),
        secondaryLabel: t('cloudCachedShort'),
        secondaryTextClass: 'text-rose-300',
      };
    }

    if (syncStatus === 'error') {
      return {
        containerClass:
          'bg-rose-950/90 border-rose-500/60 text-rose-100 hover:border-rose-400',
        networkIcon: <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
        cloudIcon: <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
        primaryLabel: t('internetOnline'),
        secondaryLabel: t('cloudErrorShort'),
        secondaryTextClass: 'text-rose-300',
      };
    }

    if (syncStatus === 'syncing') {
      return {
        containerClass:
          'bg-amber-950/75 border-amber-500/50 text-amber-100 hover:border-amber-400/80',
        networkIcon: <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
        cloudIcon: <RefreshCw className="w-3.5 h-3.5 text-amber-300 animate-spin shrink-0" />,
        primaryLabel: t('internetOnline'),
        secondaryLabel: hasPendingWrites ? t('cloudPendingShort') : t('cloudSyncingShort'),
        secondaryTextClass: 'text-amber-300',
      };
    }

    return {
      containerClass:
        'bg-emerald-950/80 border-emerald-500/40 text-emerald-100 hover:border-emerald-400/75',
      networkIcon: <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
      cloudIcon: <Cloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
      primaryLabel: t('internetOnline'),
      secondaryLabel: t('cloudSyncedShort'),
      secondaryTextClass: 'text-emerald-300',
    };
  };

  const getCloudDetailInfo = () => {
    if (syncStatus === 'error') {
      return {
        icon: <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />,
        iconBg: 'bg-rose-50 border border-rose-200',
        titleClass: 'text-rose-700',
        desc: t('cloudErrorDesc'),
      };
    }
    if (hasPendingWrites || syncStatus === 'pending') {
      return {
        icon: <CloudUpload className="w-4 h-4 text-amber-600 shrink-0" />,
        iconBg: 'bg-amber-50 border border-amber-200',
        titleClass: 'text-amber-800',
        desc: t('cloudPendingDesc'),
      };
    }
    if (!isOnline || syncStatus === 'offline' || isFromCache) {
      if (!isOnline || syncStatus === 'offline') {
        return {
          icon: <CloudOff className="w-4 h-4 text-rose-600 shrink-0" />,
          iconBg: 'bg-rose-50 border border-rose-200',
          titleClass: 'text-rose-700',
          desc: t('cloudCachedDesc'),
        };
      }
    }
    if (syncStatus === 'syncing') {
      return {
        icon: <RefreshCw className="w-4 h-4 text-amber-600 animate-spin shrink-0" />,
        iconBg: 'bg-amber-50 border border-amber-200',
        titleClass: 'text-amber-800',
        desc: t('cloudSyncingDesc'),
      };
    }
    return {
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />,
      iconBg: 'bg-emerald-50 border border-emerald-200',
      titleClass: 'text-emerald-800',
      desc: t('cloudSyncedDesc'),
    };
  };

  const trigger = getTriggerConfig();
  const cloudDetail = getCloudDetailInfo();
  const dir = language === 'ur' ? 'rtl' : 'ltr';

  return (
    <div ref={containerRef} className="relative flex items-center">
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${trigger.containerClass}`}
        title={t('statusPopoverTitle')}
      >
        <span className="flex items-center gap-1.5">
          {trigger.networkIcon}
          <span>{trigger.primaryLabel}</span>
        </span>
        <span className="text-slate-500 font-normal" aria-hidden="true">·</span>
        <span className={`flex items-center gap-1.5 ${trigger.secondaryTextClass}`}>
          {trigger.cloudIcon}
          <span>{trigger.secondaryLabel}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 opacity-75 transition-transform duration-150 shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={t('statusPopoverTitle')}
          dir={dir}
          className={`fixed inset-x-3 top-14 sm:absolute sm:inset-x-auto sm:top-full sm:mt-2 sm:w-80 ${
            language === 'ur' ? 'sm:right-0' : 'sm:left-0'
          } z-50 bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl p-4`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <h3 className="text-xs font-black text-slate-900 leading-snug">
              {t('statusPopoverTitle')}
            </h3>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              aria-label={t('cancel')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Structured Status Rows */}
          <div className="divide-y divide-slate-100 mt-1">
            {/* Row 1: Internet Connection */}
            <div className="py-3 flex items-start gap-3">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isOnline
                    ? 'bg-emerald-50 border border-emerald-200'
                    : 'bg-rose-50 border border-rose-200'
                }`}
              >
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-emerald-600" />
                ) : (
                  <WifiOff className="w-4 h-4 text-rose-600" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500">
                  {t('internetConnectionLabel')}
                </p>
                <p
                  className={`text-xs font-bold mt-0.5 leading-snug ${
                    isOnline ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {isOnline ? t('internetConnectedDesc') : t('internetOfflineDesc')}
                </p>
              </div>
            </div>

            {/* Row 2: Cloud Sync State */}
            <div className="py-3 flex items-start gap-3">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${cloudDetail.iconBg}`}
              >
                {cloudDetail.icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500">
                  {t('cloudSyncLabel')}
                </p>
                <p className={`text-xs font-bold mt-0.5 leading-relaxed ${cloudDetail.titleClass}`}>
                  {cloudDetail.desc}
                </p>
              </div>
            </div>

            {/* Row 3: Last Cloud Sync Timestamp */}
            <div className="pt-3 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-slate-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500">
                  {t('lastSyncLabel')}
                </p>
                <p
                  dir="ltr"
                  className={`text-xs font-bold text-slate-800 mt-0.5 tabular-nums ${
                    language === 'ur' ? 'text-right' : 'text-left'
                  }`}
                >
                  {lastSyncTime
                    ? lastSyncTime.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })
                    : t('neverSynced')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
