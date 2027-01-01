import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  FolderPlus,
  Lock,
  Plus,
  Printer,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { IslamicBookPage, triggerBookPagePrint } from '../../components/IslamicBookPage';
import { useMosque } from '../../context/MosqueContext';
import {
  BRAND_LOGO_FALLBACK_SRC,
  BRAND_LOGO_SRC,
  BRAND_WATERMARK_TEXT,
  BRAND_WATERMARK_TEXT_UPPER,
} from '../../lib/brandWatermark';
import { DEFAULT_MOSQUE_QR_URL, generateUpiQrDataUrl } from '../../lib/qrHelper';
import { SecurityGate } from './SecurityGate';
import { SettingsModal } from './SettingsModal';
import { StudentTable } from './StudentTable';
import {
  DEFAULT_BATCH_NAME,
  SCRIPT_OPTIONS,
  getColumnDisplayLabel,
  isRtlScript,
  loadAuthRecord,
  loadBatches,
  loadColumns,
  loadDirectoryScript,
  loadStudents,
  normalizeBatchName,
  sanitizeCellText,
  saveBatches,
  saveColumns,
  saveDirectoryScript,
  saveStudents,
  transliterateText,
  type DirectoryAuthRecord,
  type DirectoryColumn,
  type DirectoryScript,
  type StudentRecord,
} from './TransliterationUtil';

export const StudentDirectoryModule: React.FC = () => {
  const { getFolderPaymentProfile } = useMosque();
  const fundingProfile = getFolderPaymentProfile('muawineen');

  const [script, setScript] = useState<DirectoryScript>(loadDirectoryScript);
  const [columns, setColumns] = useState<DirectoryColumn[]>(loadColumns);
  const [students, setStudents] = useState<StudentRecord[]>(loadStudents);
  const [batches, setBatches] = useState<string[]>(() => loadBatches(loadStudents()));

  // Unlocked flag lives strictly in React memory (never persisted as a bypass token)
  const [unlocked, setUnlocked] = useState(false);
  const [authRecord, setAuthRecord] = useState<DirectoryAuthRecord | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState<string>('ALL');
  const [newBatchOpen, setNewBatchOpen] = useState(false);
  const [newBatchName, setNewBatchName] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [printPickerOpen, setPrintPickerOpen] = useState(false);
  const [printingBatch, setPrintingBatch] = useState<string | null>(null);
  const [fundingQrUrl, setFundingQrUrl] = useState<string>(DEFAULT_MOSQUE_QR_URL);
  const [feedback, setFeedback] = useState<string | null>(null);

  const rtl = isRtlScript(script);
  const isUrdu = script === 'ur';
  const isHindi = script === 'hi';
  const isRoman = script === 'roman';

  const t = useCallback(
    (ur: string, hi: string, roman: string, en: string) =>
      isUrdu ? ur : isHindi ? hi : isRoman ? roman : en,
    [isUrdu, isHindi, isRoman]
  );

  // Persist changes non-destructively to localStorage
  useEffect(() => {
    saveDirectoryScript(script);
  }, [script]);

  useEffect(() => {
    saveColumns(columns);
  }, [columns]);

  useEffect(() => {
    saveStudents(students);
  }, [students]);

  useEffect(() => {
    saveBatches(batches);
  }, [batches]);

  useEffect(() => {
    let active = true;
    void loadAuthRecord().then((rec) => {
      if (active) setAuthRecord(rec);
    });
    return () => {
      active = false;
    };
  }, []);

  // Resolve real Muawineen Funding QR code for the print footer (read-only)
  useEffect(() => {
    let isCurrent = true;
    const resolveQr = async () => {
      if (fundingProfile.qrCodeMode === 'custom_image' && fundingProfile.customQrImageUrl) {
        if (isCurrent) setFundingQrUrl(fundingProfile.customQrImageUrl);
      } else if (fundingProfile.qrCodeMode === 'auto_upi' && fundingProfile.upiId?.trim()) {
        const gen = await generateUpiQrDataUrl(fundingProfile.upiId, fundingProfile.upiPayeeName);
        if (isCurrent) setFundingQrUrl(gen);
      } else {
        if (isCurrent) setFundingQrUrl(DEFAULT_MOSQUE_QR_URL);
      }
    };
    void resolveQr();
    return () => {
      isCurrent = false;
    };
  }, [
    fundingProfile.qrCodeMode,
    fundingProfile.customQrImageUrl,
    fundingProfile.upiId,
    fundingProfile.upiPayeeName,
  ]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const notify = useCallback((msg: string) => setFeedback(msg), []);

  const visibleColumns = useMemo(
    () => columns.filter((col) => col.visible !== false),
    [columns]
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (batchFilter !== 'ALL' && normalizeBatchName(s.batch) !== batchFilter) {
        return false;
      }
      if (!q) return true;
      if (s.batch.toLowerCase().includes(q)) return true;
      return Object.values(s.fields).some((val) => {
        if (!val) return false;
        return (
          val.toLowerCase().includes(q) ||
          transliterateText(val, script).toLowerCase().includes(q)
        );
      });
    });
  }, [students, batchFilter, searchQuery, script]);

  const visibleBatches = useMemo(() => {
    if (batchFilter !== 'ALL') return [batchFilter];
    return Array.from(new Set([DEFAULT_BATCH_NAME, ...batches]));
  }, [batchFilter, batches]);

  const printRows = useMemo(() => {
    if (!printingBatch) return [];
    const target = normalizeBatchName(printingBatch);
    return students.filter((s) => normalizeBatchName(s.batch) === target);
  }, [printingBatch, students]);

  const qrFooterMessage = isUrdu
    ? 'اسکین کرکے تعاون کریں'
    : isHindi
      ? 'स्कैन करके तावून करें'
      : 'Scan Karke Taawun Karein';

  const fundingUpiId = fundingProfile.upiId?.trim() || '';

  const preloadPrintImage = useCallback((src: string) => {
    if (typeof Image === 'undefined' || !src) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const img = new Image();
      const timer = window.setTimeout(resolve, 1200);
      img.onload = () => {
        window.clearTimeout(timer);
        resolve();
      };
      img.onerror = () => {
        window.clearTimeout(timer);
        resolve();
      };
      img.src = src;
    });
  }, []);

  const handlePrintBatch = useCallback(
    (batchName: string) => {
      const target = normalizeBatchName(batchName);
      setPrintPickerOpen(false);
      setPrintingBatch(target);
      document.body.classList.add('is-printing-student-roster');
      notify(
        t(
          `"${target}" پرنٹ تیار ہو رہا ہے...`,
          `"${target}" प्रिंट तैयार हो रहा है...`,
          `"${target}" print taiyar ho raha hai...`,
          `Preparing print sheet for "${target}"...`
        )
      );
      window.setTimeout(() => {
        void Promise.all([
          preloadPrintImage(BRAND_LOGO_SRC),
          preloadPrintImage(fundingQrUrl),
        ]).then(() =>
          triggerBookPagePrint(`Student-Roster-${target}`).finally(() => {
            window.setTimeout(() => {
              document.body.classList.remove('is-printing-student-roster');
              setPrintingBatch(null);
            }, 1600);
          })
        );
      }, 120);
    },
    [fundingQrUrl, notify, preloadPrintImage, t]
  );

  useEffect(() => {
    return () => {
      document.body.classList.remove('is-printing-student-roster');
    };
  }, []);

  const handleToolbarPrintClick = () => {
    if (batchFilter !== 'ALL') {
      handlePrintBatch(batchFilter);
    } else if (batches.length === 1) {
      handlePrintBatch(batches[0]);
    } else {
      setPrintPickerOpen(true);
    }
  };

  const handleAddStudent = useCallback(
    (targetBatch: string = DEFAULT_BATCH_NAME) => {
      const normalized = normalizeBatchName(targetBatch);
      const newRecord: StudentRecord = {
        id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        batch: normalized,
        fields: {
          name: '',
          fatherName: '',
          mobile: '',
          batch: normalized,
          progress: '',
        },
        updatedAt: new Date().toISOString(),
      };
      setStudents((prev) => [newRecord, ...prev]);
      setBatches((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
      notify(
        t(
          'نیا طالبِ علم شامل ہو گیا۔ نام پر کلک کر کے لکھیں۔',
          'नया छात्र जुड़ गया। नाम पर क्लिक करके विवरण भरें।',
          'Naya student jud gaya. Cell par click karke details bharein.',
          'New student row added. Click any cell to edit inline.'
        )
      );
    },
    [notify, t]
  );

  const handleUpdateCell = useCallback(
    (studentId: string, columnId: string, value: string) => {
      const cleanVal = sanitizeCellText(value);
      let movedToBatch: string | null = null;
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== studentId) return s;
          if (columnId === 'batch') {
            const nextBatch = normalizeBatchName(cleanVal);
            if (nextBatch !== normalizeBatchName(s.batch)) {
              movedToBatch = nextBatch;
            }
            setBatches((bPrev) => (bPrev.includes(nextBatch) ? bPrev : [...bPrev, nextBatch]));
            return {
              ...s,
              batch: nextBatch,
              fields: { ...s.fields, batch: nextBatch },
              updatedAt: new Date().toISOString(),
            };
          }
          return {
            ...s,
            fields: { ...s.fields, [columnId]: cleanVal },
            updatedAt: new Date().toISOString(),
          };
        })
      );
      if (movedToBatch) {
        notify(
          t(
            `طالبِ علم "${movedToBatch}" بیچ میں منتقل اور محفوظ ہو گیا۔`,
            `छात्र "${movedToBatch}" बैच में मूव और सेव हो गया।`,
            `Student "${movedToBatch}" batch mein move aur save ho gaya.`,
            `Student moved to "${movedToBatch}" and saved.`
          )
        );
      } else {
        notify(
          t('لوکل اسٹوریج میں محفوظ ہوا۔', 'localStorage में सेव हो गया।', 'Saved locally.', 'Saved locally.')
        );
      }
    },
    [notify, t]
  );

  const handleRenameHeader = useCallback(
    (columnId: string, nextLabel: string) => {
      const clean = sanitizeCellText(nextLabel, 64).trim();
      if (!clean) return;
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId
            ? {
                ...col,
                label: clean,
                labels: col.labels ? { ...col.labels, [script]: clean } : undefined,
              }
            : col
        )
      );
      notify(
        t('کالم ہیڈر محفوظ ہو گیا۔', 'कॉलम नाम सेव हो गया।', 'Column header updated.', 'Column header updated.')
      );
    },
    [script, notify, t]
  );

  const handleDeleteStudent = useCallback(
    (studentId: string) => {
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
      notify(t('ریکارڈ ہٹا دیا گیا۔', 'रिकॉर्ड हटा दिया गया।', 'Student removed.', 'Student removed.'));
    },
    [notify, t]
  );

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeBatchName(newBatchName);
    if (!newBatchName.trim()) return;
    setBatches((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    setNewBatchName('');
    setNewBatchOpen(false);
    notify(
      t(
        `بیچ "${normalized}" شامل ہو گیا۔`,
        `बैच "${normalized}" जोड़ दिया गया।`,
        `Batch "${normalized}" add ho gaya.`,
        `Batch "${normalized}" added.`
      )
    );
  };

  if (!unlocked) {
    return (
      <SecurityGate
        script={script}
        onChangeScript={setScript}
        onUnlock={(auth) => {
          setAuthRecord(auth);
          setUnlocked(true);
        }}
      />
    );
  }

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 ${
        isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'
      }`}
    >
      {/* Main On-Screen UI (Hidden while printing single batch) */}
      <div className="no-print space-y-5">
        {/* Editorial Directory Header */}
        <div className="bg-[#FBF6EC] rounded-2xl border border-[#D8C9AA] p-4 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[#D8C9AA]">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#57534E] tabular-nums">
                <span>{t('معاونین یونیفائیڈ ہب', 'मुआविनीन यूनिफाइड हब', 'Muawineen Unified Hub', 'Muawineen Unified Hub')}</span>
                <span aria-hidden="true">·</span>
                <span>{students.length} {t('طلباء', 'छात्र', 'students', 'students')}</span>
                <span aria-hidden="true">·</span>
                <span>{batches.length} {t('بیچ', 'बैच', 'batches', 'batches')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-[#92400E]">{DEFAULT_BATCH_NAME}</span>
              </div>
              <h1
                className={`font-black text-[#064E3B] ${
                  isUrdu ? 'text-3xl leading-[1.8]' : 'text-2xl sm:text-3xl tracking-tight'
                }`}
              >
                {t('طلباء ڈائریکٹری', 'छात्र डायरेक्टरी', 'Student Directory', 'Student Directory')}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="min-h-[40px] px-3.5 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#064E3B] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span>{t('سیٹنگز / کالم', 'सेटिंग्स / पासवर्ड', 'Settings', 'Settings')}</span>
              </button>

              <button
                type="button"
                onClick={() => setUnlocked(false)}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#064E3B] hover:bg-[#053D2E] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>{t('لاک کریں', 'लॉक करें', 'Lock', 'Lock')}</span>
              </button>
            </div>
          </div>

          {/* Script / Transliteration Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[#57534E] me-1">
                {t('زبان و رسم الخط:', 'भाषा / लिप्यंतरण:', 'Script:', 'Transliteration:')}
              </span>
              {SCRIPT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScript(opt.id)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                    script === opt.id
                      ? 'bg-[#064E3B] text-white border-[#064E3B]'
                      : 'bg-white text-stone-800 border-[#D8C9AA] hover:bg-[#F2E9D6]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Search & Batch Filter */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <div className="relative flex-1 sm:w-60">
                <Search className="w-4 h-4 text-[#78716C] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(
                    'نام، موبائل یا بیچ تلاش...',
                    'नाम, मोबाइल या बैच खोजें...',
                    'Search name, mobile, batch...',
                    'Search name, mobile, batch...'
                  )}
                  className="w-full min-h-[40px] ps-9 pe-3 rounded-xl bg-white border border-[#D8C9AA] text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
                />
              </div>

              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="min-h-[40px] px-3 rounded-xl bg-white border border-[#D8C9AA] text-xs font-bold text-[#064E3B] focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
              >
                <option value="ALL">
                  {t('تمام بیچ', 'सभी बैच', 'All Batches', 'All Batches')}
                </option>
                {batches.map((b) => (
                  <option key={b} value={b}>
                    {transliterateText(b, script)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Simplified Action Toolbar: Add Student, New Batch & Single Print */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleAddStudent(batchFilter === 'ALL' ? DEFAULT_BATCH_NAME : batchFilter)}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#064E3B] hover:bg-[#053D2E] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{t('نیا طالبِ علم', 'नया छात्र जोड़ें', 'Add Student', 'Add Student')}</span>
              </button>

              <button
                type="button"
                onClick={() => setNewBatchOpen((prev) => !prev)}
                className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#064E3B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <FolderPlus className="w-4 h-4 shrink-0" />
                <span>{t('نیا بیچ', 'नया बैच', 'New Batch', 'New Batch')}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleToolbarPrintClick}
              className="min-h-[40px] px-4 rounded-xl bg-[#064E3B] hover:bg-[#053D2E] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>{t('پرنٹ', 'प्रिंट', 'Print', 'Print')}</span>
            </button>
          </div>

          {/* Inline New Batch Creator */}
          {newBatchOpen && (
            <form
              onSubmit={handleCreateBatch}
              className="pt-3 border-t border-[#D8C9AA] flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={newBatchName}
                onChange={(e) => setNewBatchName(e.target.value)}
                placeholder={t(
                  'نئے بیچ کا نام (مثلاً: Hifz Batch A)',
                  'नए बैच का नाम (जैसे: Hifz Batch A)',
                  'Naye batch ka naam (e.g. Hifz Batch A)',
                  'New batch name (e.g. Hifz Batch A)'
                )}
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-white border border-[#D8C9AA] text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
              />
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-[#064E3B] text-white text-xs font-black cursor-pointer whitespace-nowrap"
              >
                {t('بیچ بنائیں', 'बैच बनाएँ', 'Create Batch', 'Create Batch')}
              </button>
            </form>
          )}
        </div>

        {/* Inline Feedback Notice */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl bg-[#064E3B] text-white px-4 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Always-Grouped Editable Roster Table */}
        <StudentTable
          script={script}
          columns={columns}
          students={filteredStudents}
          batches={visibleBatches}
          onUpdateCell={handleUpdateCell}
          onRenameHeader={handleRenameHeader}
          onDeleteStudent={handleDeleteStudent}
          onQuickAddInBatch={handleAddStudent}
          onPrintBatch={handlePrintBatch}
        />
      </div>

      {/* Single-Batch Print Sheet (Hidden on Screen, Prints Cleanly) */}
      {printingBatch && (
        <div className="hidden print:block student-directory-print-sheet">
          {/* Scoped Background Watermark (6% diagonal logo + name) */}
          <div aria-hidden="true" className="student-print-watermark">
            <div className="student-print-watermark-inner">
              <img
                src={BRAND_LOGO_SRC}
                alt=""
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallback) {
                    img.dataset.fallback = '1';
                    img.src = BRAND_LOGO_FALLBACK_SRC;
                  }
                }}
                className="w-[34mm] h-[34mm] object-contain rounded-full grayscale"
              />
              <span className="student-print-latin text-[22pt] font-extrabold tracking-[0.09em] text-slate-900 uppercase">
                {BRAND_WATERMARK_TEXT_UPPER}
              </span>
            </div>
          </div>

          <IslamicBookPage
            bookTitle={t('طلباء ڈائریکٹری', 'छात्र डायरेक्टरी', 'Student Directory', 'Student Directory')}
            sectionTitle={transliterateText(printingBatch, script)}
            pageNumber={1}
            footerLeft={BRAND_WATERMARK_TEXT}
            footerRight={`${printRows.length} ${t('طلباء', 'छात्र', 'students', 'students')}`}
            dir={rtl ? 'rtl' : 'ltr'}
          >
            <div className="relative z-10 space-y-5">
              {/* Fixed Top-Right Brand Header (always pinned top-right in LTR & RTL) */}
              <div className="relative min-h-[44px] pb-3 border-b border-[#D8C9AA]">
                <div
                  dir="ltr"
                  className="student-print-latin absolute top-0 right-0 flex items-center gap-2 text-right"
                >
                  <div className="leading-tight">
                    <div className="text-[11px] font-black tracking-tight text-[#064E3B] whitespace-nowrap">
                      {BRAND_WATERMARK_TEXT}
                    </div>
                  </div>
                  <img
                    src={BRAND_LOGO_SRC}
                    alt={BRAND_WATERMARK_TEXT}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallback) {
                        img.dataset.fallback = '1';
                        img.src = BRAND_LOGO_FALLBACK_SRC;
                      }
                    }}
                    className="w-9 h-9 rounded-full object-contain border border-[#C9B794] bg-white shrink-0"
                  />
                </div>

                <div className="text-center pt-10 space-y-1">
                  <h2 className="text-2xl font-black text-[#064E3B]">
                    {transliterateText(printingBatch, script)}
                  </h2>
                  <p className="text-xs font-bold text-[#57534E] tabular-nums">
                    {t('کل طلباء:', 'कुल छात्र:', 'Total Students:', 'Total Students:')}{' '}
                    {printRows.length} · {new Date().toLocaleDateString('en-GB')}
                  </p>
                </div>
              </div>

              <table className="w-full border-collapse border border-[#C9B794] text-xs bg-transparent">
                <thead className="bg-[#F2E9D6]/90">
                  <tr>
                    <th className="border border-[#C9B794] px-2 py-2 text-start font-black text-[#064E3B] w-10">
                      #
                    </th>
                    {visibleColumns.map((col) => (
                      <th
                        key={col.id}
                        className="border border-[#C9B794] px-2.5 py-2 text-start font-black text-[#064E3B]"
                      >
                        {getColumnDisplayLabel(col, script)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {printRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={visibleColumns.length + 1}
                        className="border border-[#C9B794] px-3 py-6 text-center text-[#78716C]"
                      >
                        {t(
                          'اس بیچ میں ابھی کوئی طالبِ علم درج نہیں ہے۔',
                          'इस बैच में अभी कोई छात्र दर्ज नहीं है।',
                          'Is batch mein abhi koi student nahi hai.',
                          'No students in this batch yet.'
                        )}
                      </td>
                    </tr>
                  ) : (
                    printRows.map((student, idx) => (
                      <tr key={student.id}>
                        <td className="border border-[#C9B794] px-2 py-1.5 font-mono tabular-nums">
                          {idx + 1}
                        </td>
                        {visibleColumns.map((col) => {
                          const isBatchCol = col.id === 'batch' || col.type === 'batch';
                          const raw = isBatchCol ? student.batch : student.fields[col.id] || '';
                          const display =
                            col.type === 'tel' ? raw : transliterateText(raw, script);
                          return (
                            <td
                              key={col.id}
                              className={`border border-[#C9B794] px-2.5 py-1.5 ${
                                col.type === 'tel' ? 'font-mono tabular-nums' : ''
                              }`}
                            >
                              {display || '—'}
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {/* Centered Multilingual Muawineen Funding QR Footer */}
              <div className="student-print-qr-footer pt-4 border-t border-[#D8C9AA] flex flex-col items-center justify-center text-center gap-2">
                <p
                  dir="ltr"
                  className="student-print-latin text-xs font-black tracking-wide uppercase text-[#064E3B]"
                >
                  Muawineen Funding
                </p>
                <div className="bg-white p-1.5 rounded-xl border border-[#C9B794] inline-flex items-center justify-center">
                  <img
                    src={fundingQrUrl}
                    alt="Muawineen Funding QR Code"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallback) {
                        img.dataset.fallback = '1';
                        img.src = DEFAULT_MOSQUE_QR_URL;
                      }
                    }}
                    className="w-28 h-28 object-contain"
                  />
                </div>
                <p
                  dir={rtl ? 'rtl' : 'ltr'}
                  className={`font-black text-[#064E3B] ${
                    isUrdu ? 'font-nastaleeq text-lg leading-[1.9]' : isHindi ? 'font-hindi text-sm' : 'student-print-latin text-sm'
                  }`}
                >
                  {qrFooterMessage}
                </p>
                {fundingUpiId && (
                  <p
                    dir="ltr"
                    className="student-print-latin font-mono text-[11px] font-bold text-[#44403C]"
                  >
                    UPI ID: {fundingUpiId}
                  </p>
                )}
              </div>
            </div>
          </IslamicBookPage>
        </div>
      )}

      {/* Single-Batch Print Picker Modal (Shown when "All Batches" is active) */}
      {printPickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPrintPickerOpen(false)}
          className="no-print fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FBF6EC] border border-[#D8C9AA] rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
          >
            <div className="bg-[#064E3B] text-white px-4 py-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-black">
                {t(
                  'پرنٹ کے لیے ایک بیچ منتخب کریں',
                  'प्रिंट के लिए एक बैच चुनें',
                  'Print ke liye ek batch chunein',
                  'Select One Batch to Print'
                )}
              </h3>
              <button
                type="button"
                onClick={() => setPrintPickerOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-2 max-h-[60vh] overflow-y-auto">
              {batches.map((b) => {
                const count = students.filter((s) => normalizeBatchName(s.batch) === b).length;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => handlePrintBatch(b)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] flex items-center justify-between gap-2 text-start cursor-pointer transition-colors"
                  >
                    <span className="font-bold text-sm text-[#064E3B] truncate">
                      {transliterateText(b, script)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#78716C] shrink-0">
                      <span>{count}</span>
                      <Printer className="w-3.5 h-3.5 text-[#064E3B]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal (Columns & Password Management) */}
      {authRecord && (
        <SettingsModal
          isOpen={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          script={script}
          columns={columns}
          onUpdateColumns={(next) => {
            setColumns(next);
            notify(t('کالم محفوظ ہو گئے۔', 'कॉलम सेव हो गए।', 'Columns saved.', 'Columns saved.'));
          }}
          authRecord={authRecord}
          onAuthUpdated={(nextAuth) => setAuthRecord(nextAuth)}
        />
      )}
    </div>
  );
};

export default StudentDirectoryModule;
