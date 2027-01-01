import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Edit3,
  FolderPlus,
  Globe2,
  GraduationCap,
  LogOut,
  Plus,
  Printer,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { triggerBookPagePrint } from '../../components/IslamicBookPage';
import {
  BRAND_LOGO_FALLBACK_SRC,
  BRAND_LOGO_SRC,
  BRAND_WATERMARK_TEXT,
  BRAND_WATERMARK_TEXT_UPPER,
} from '../../lib/brandWatermark';
import { SecurityGate } from './SecurityGate';
import { StudentTable } from './StudentTable';
import {
  DEFAULT_BATCH_NAME,
  DEFAULT_INSTITUTE_TITLES,
  isRtlScript,
  loadBatches,
  loadDirectoryScript,
  loadInstituteTitles,
  loadLoginSession,
  loadStudents,
  loadTrashedStudents,
  normalizeBatchName,
  sanitizeCellText,
  saveBatches,
  saveDirectoryScript,
  saveInstituteTitles,
  saveLoginSession,
  saveStudents,
  saveTrashedStudents,
  transliterateText,
  type DirectoryScript,
  type StudentRecord,
  type TrashedStudentRecord,
} from './TransliterationUtil';

const LANGUAGE_OPTIONS: ReadonlyArray<{
  id: DirectoryScript;
  label: string;
}> = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' },
  { id: 'roman', label: 'Roman Urdu' },
  { id: 'ur', label: 'اردو' },
];

const PRINT_HEADERS: Record<
  DirectoryScript,
  {
    serial: string;
    name: string;
    fatherName: string;
    mobile: string;
    batch: string;
  }
> = {
  en: {
    serial: '#',
    name: 'Name',
    fatherName: "Father's Name",
    mobile: 'Mobile Number',
    batch: 'Batch',
  },
  hi: {
    serial: '#',
    name: 'नाम',
    fatherName: 'वालिद का नाम',
    mobile: 'मोबाइल नंबर',
    batch: 'बैच',
  },
  roman: {
    serial: '#',
    name: 'Naam',
    fatherName: 'Walid ka Naam',
    mobile: 'Mobile Number',
    batch: 'Batch',
  },
  ur: {
    serial: '#',
    name: 'نام',
    fatherName: 'والد کا نام',
    mobile: 'موبائل نمبر',
    batch: 'بیچ',
  },
};

export const StudentDirectoryModule: React.FC = () => {
  const [script, setScript] = useState<DirectoryScript>(loadDirectoryScript);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(loadLoginSession);

  const [instituteTitles, setInstituteTitles] = useState<Record<DirectoryScript, string>>(
    loadInstituteTitles
  );
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [trashedStudents, setTrashedStudents] = useState<TrashedStudentRecord[]>([]);
  const [batches, setBatches] = useState<string[]>([DEFAULT_BATCH_NAME]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active');

  // Inline-editable institute title in header
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [titleDraft, setTitleDraft] = useState<string>('');

  // Single-column vertical stacked Add / Edit Student form (inline above table)
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [formName, setFormName] = useState<string>('');
  const [formFatherName, setFormFatherName] = useState<string>('');
  const [formMobile, setFormMobile] = useState<string>('');
  const [formBatch, setFormBatch] = useState<string>(DEFAULT_BATCH_NAME);
  const [formError, setFormError] = useState<string | null>(null);

  // Single-column inline New Batch form
  const [newBatchOpen, setNewBatchOpen] = useState<boolean>(false);
  const [newBatchName, setNewBatchName] = useState<string>('');

  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const formCardRef = useRef<HTMLDivElement>(null);

  const rtl = isRtlScript(script);
  const isUrdu = script === 'ur';
  const isHindi = script === 'hi';
  const isRoman = script === 'roman';

  const t = useCallback(
    (en: string, hi: string, roman: string, ur: string) =>
      isUrdu ? ur : isHindi ? hi : isRoman ? roman : en,
    [isUrdu, isHindi, isRoman]
  );

  const activeInstituteTitle = instituteTitles[script] || DEFAULT_INSTITUTE_TITLES[script];
  const printHeaders = PRINT_HEADERS[script];

  // Persist language & per-language institute title
  useEffect(() => {
    saveDirectoryScript(script);
  }, [script]);

  useEffect(() => {
    saveInstituteTitles(instituteTitles);
  }, [instituteTitles]);

  // Initial read of active students, trashed students, and batches
  useEffect(() => {
    let active = true;
    try {
      const loadedStudents = loadStudents();
      const loadedTrash = loadTrashedStudents();
      const loadedBatches = loadBatches(loadedStudents);
      if (active) {
        setStudents(loadedStudents);
        setTrashedStudents(loadedTrash);
        setBatches(loadedBatches);
        setErrorMessage(null);
        setIsLoading(false);
      }
    } catch {
      if (active) {
        setErrorMessage(
          t(
            'Could not read saved records from browser storage.',
            'ब्राउज़र स्टोरेज से सहेजे गए रिकॉर्ड पढ़े नहीं जा सके।',
            'Browser storage se save kiye gaye records nahi mil sake.',
            'براؤزر اسٹوریج سے محفوظ شدہ ریکارڈ پڑھا نہیں جا سکا۔'
          )
        );
        setIsLoading(false);
      }
    }
    return () => {
      active = false;
    };
  }, [t]);

  // Persist active records, trash records, and batches safely once loaded
  useEffect(() => {
    if (!isLoading) saveStudents(students);
  }, [students, isLoading]);

  useEffect(() => {
    if (!isLoading) saveTrashedStudents(trashedStudents);
  }, [trashedStudents, isLoading]);

  useEffect(() => {
    if (!isLoading) saveBatches(batches);
  }, [batches, isLoading]);

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  useEffect(() => {
    return () => {
      document.body.classList.remove('is-printing-student-roster');
    };
  }, []);

  const handleLanguageChange = (nextScript: DirectoryScript) => {
    setScript(nextScript);
    if (isEditingTitle) {
      setTitleDraft(instituteTitles[nextScript] || DEFAULT_INSTITUTE_TITLES[nextScript]);
    }
  };

  // Institute title edit handlers
  const handleStartTitleEdit = () => {
    setTitleDraft(activeInstituteTitle);
    setIsEditingTitle(true);
  };

  const handleSaveTitle = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = sanitizeCellText(titleDraft, 120).trim();
    const nextValue = cleaned || DEFAULT_INSTITUTE_TITLES[script];
    setInstituteTitles((prev) => ({
      ...prev,
      [script]: nextValue,
    }));
    setIsEditingTitle(false);
    setStatusNotice(
      t(
        'Institute title saved.',
        'संस्थान का नाम सहेजा गया।',
        'Idare ka naam save ho gaya.',
        'ادارے کا نام محفوظ ہو گیا۔'
      )
    );
  };

  // Logout handler
  const handleLogout = () => {
    saveLoginSession(false);
    setIsLoggedIn(false);
    setFormOpen(false);
    setEditingStudentId(null);
    setNewBatchOpen(false);
    setIsEditingTitle(false);
  };

  // Vertical Add / Edit Student form handlers
  const openAddStudentForm = () => {
    setActiveTab('active');
    setNewBatchOpen(false);
    setEditingStudentId(null);
    setFormName('');
    setFormFatherName('');
    setFormMobile('');
    setFormBatch(batches[0] || DEFAULT_BATCH_NAME);
    setFormError(null);
    setFormOpen(true);
    window.setTimeout(() => {
      formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const openEditStudentForm = (student: StudentRecord) => {
    setActiveTab('active');
    setNewBatchOpen(false);
    setEditingStudentId(student.id);
    setFormName(student.fields.name || '');
    setFormFatherName(student.fields.fatherName || '');
    setFormMobile(student.fields.mobile || '');
    setFormBatch(student.batch || student.fields.batch || DEFAULT_BATCH_NAME);
    setFormError(null);
    setFormOpen(true);
    window.setTimeout(() => {
      formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const closeStudentForm = () => {
    setFormOpen(false);
    setEditingStudentId(null);
    setFormError(null);
  };

  const handleSaveStudentForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeCellText(formName, 120).trim();
    const cleanFather = sanitizeCellText(formFatherName, 120).trim();
    const cleanMobile = sanitizeCellText(formMobile, 32).trim();
    const cleanBatch = normalizeBatchName(formBatch);

    if (!cleanName) {
      setFormError(
        t(
          'Please enter the student name.',
          'कृपया छात्र का नाम दर्ज करें।',
          'Barah-e-karam student ka naam darj karein.',
          'براہِ کرم طالبِ علم کا نام درج کریں۔'
        )
      );
      return;
    }

    setFormError(null);
    setBatches((prev) => (prev.includes(cleanBatch) ? prev : [...prev, cleanBatch]));

    if (editingStudentId) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === editingStudentId
            ? {
                ...s,
                batch: cleanBatch,
                fields: {
                  ...s.fields,
                  name: cleanName,
                  fatherName: cleanFather,
                  mobile: cleanMobile,
                  batch: cleanBatch,
                },
                updatedAt: new Date().toISOString(),
              }
            : s
        )
      );
      setStatusNotice(
        t(
          'Student record updated.',
          'छात्र रिकॉर्ड अपडेट हो गया।',
          'Student record update ho gaya.',
          'طالبِ علم کا ریکارڈ اپ ڈیٹ ہو گیا۔'
        )
      );
    } else {
      const nextRecord: StudentRecord = {
        id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        batch: cleanBatch,
        fields: {
          name: cleanName,
          fatherName: cleanFather,
          mobile: cleanMobile,
          batch: cleanBatch,
        },
        updatedAt: new Date().toISOString(),
      };
      setStudents((prev) => [nextRecord, ...prev]);
      setStatusNotice(
        t(
          'New student added.',
          'नया छात्र जोड़ दिया गया।',
          'Naya student jud gaya.',
          'نیا طالبِ علم شامل ہو گیا۔'
        )
      );
    }

    closeStudentForm();
  };

  // New Batch handler
  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeCellText(newBatchName, 80).trim();
    if (!cleaned) return;
    setBatches((prev) => (prev.includes(cleaned) ? prev : [...prev, cleaned]));
    setNewBatchName('');
    setNewBatchOpen(false);
    setStatusNotice(
      t(
        `Batch "${cleaned}" added.`,
        `बैच "${cleaned}" जोड़ दिया गया।`,
        `Batch "${cleaned}" add ho gaya.`,
        `بیچ "${cleaned}" شامل ہو گیا۔`
      )
    );
  };

  // Soft Delete -> Move to Recycle Bin / Trash
  const handleSoftDeleteStudent = (studentId: string) => {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    setTrashedStudents((prev) => [
      { ...target, deletedAt: new Date().toISOString() },
      ...prev.filter((item) => item.id !== studentId),
    ]);
    if (editingStudentId === studentId) closeStudentForm();
    setStatusNotice(
      t(
        'Moved to Recycle Bin.',
        'रीसायकल बिन में भेज दिया गया।',
        'Recycle Bin mein bhej diya gaya.',
        'ری سائیکل بن میں منتقل ہو گیا۔'
      )
    );
  };

  // Restore from Recycle Bin / Trash -> Active directory
  const handleRestoreStudent = (studentId: string) => {
    const target = trashedStudents.find((s) => s.id === studentId);
    if (!target) return;
    const { deletedAt: _deletedAt, ...restored } = target;
    void _deletedAt;
    setTrashedStudents((prev) => prev.filter((s) => s.id !== studentId));
    setStudents((prev) => [restored, ...prev.filter((item) => item.id !== studentId)]);
    setBatches((prev) => (prev.includes(restored.batch) ? prev : [...prev, restored.batch]));
    setStatusNotice(
      t(
        'Student restored to active directory.',
        'छात्र सक्रिय डायरेक्टरी में वापस आ गया।',
        'Student wapas active directory mein aa gaya.',
        'طالبِ علم فعال ڈائریکٹری میں بحال ہو گیا۔'
      )
    );
  };

  // Permanent Delete from Recycle Bin / Trash
  const handlePermanentDeleteStudent = (studentId: string) => {
    setTrashedStudents((prev) => prev.filter((s) => s.id !== studentId));
    setStatusNotice(
      t(
        'Student permanently deleted.',
        'छात्र हमेशा के लिए हटा दिया गया।',
        'Student hamesha ke liye delete ho gaya.',
        'طالبِ علم مستقل طور پر حذف ہو گیا۔'
      )
    );
  };

  // Printing strictly active (non-deleted) student records
  const preloadPrintImage = useCallback((src: string) => {
    if (typeof Image === 'undefined' || !src) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const img = new Image();
      const timer = window.setTimeout(resolve, 1000);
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

  const handlePrint = useCallback(() => {
    setIsEditingTitle(false);
    document.body.classList.add('is-printing-student-roster');
    window.setTimeout(() => {
      void preloadPrintImage(BRAND_LOGO_SRC).then(() =>
        triggerBookPagePrint(`Student-Directory-${activeInstituteTitle}`).finally(() => {
          window.setTimeout(() => {
            document.body.classList.remove('is-printing-student-roster');
          }, 1600);
        })
      );
    }, 80);
  }, [activeInstituteTitle, preloadPrintImage]);

  if (!isLoggedIn) {
    return (
      <SecurityGate
        script={script}
        instituteTitle={activeInstituteTitle}
        onChangeScript={setScript}
        onUnlock={(auth) => {
          saveLoginSession(true, auth.username);
          setIsLoggedIn(true);
        }}
      />
    );
  }

  const fontClass = isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans';

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className={`space-y-5 ${fontClass}`}>
      {/* On-Screen UI (Hidden in Print) */}
      <div className="no-print space-y-5">
        {/* Jama Masjid Fund Hero Header Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex flex-wrap items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white shadow-md shadow-emerald-700/20 flex items-center justify-center shrink-0">
                <GraduationCap className="w-6 h-6" />
              </div>

              <div className="min-w-0 flex-1">
                {isEditingTitle ? (
                  <form
                    onSubmit={handleSaveTitle}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') setIsEditingTitle(false);
                      }}
                      aria-label={t('Institute title', 'संस्थान का नाम', 'Idare ka naam', 'ادارے کا نام')}
                      placeholder={DEFAULT_INSTITUTE_TITLES[script]}
                      className={`min-w-[180px] flex-1 max-w-md min-h-[42px] px-3 rounded-xl bg-white border-2 border-emerald-700 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-700/20 ${
                        isUrdu ? 'text-lg leading-[1.7]' : 'text-sm sm:text-base'
                      }`}
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="submit"
                        className="min-h-[42px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{t('Save', 'सहेजें', 'Save', 'محفوظ')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingTitle(false)}
                        className="min-h-[42px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <X className="w-4 h-4 shrink-0" />
                        <span>{t('Cancel', 'रद्द करें', 'Cancel', 'منسوخ')}</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h1
                      onClick={handleStartTitleEdit}
                      title={t(
                        'Click to edit institute title',
                        'संस्थान का नाम बदलने के लिए क्लिक करें',
                        'Idare ka naam badalne ke liye click karein',
                        'ادارے کا نام تبدیل کرنے کے لیے کلک کریں'
                      )}
                      className={`font-black text-slate-900 tracking-tight break-words [overflow-wrap:anywhere] cursor-pointer hover:text-emerald-800 transition-colors ${
                        isUrdu
                          ? 'text-[clamp(1.25rem,5vw,1.75rem)] leading-[1.7]'
                          : 'text-[clamp(1.1rem,4.4vw,1.5rem)] leading-tight'
                      }`}
                    >
                      {activeInstituteTitle}
                    </h1>
                    <button
                      type="button"
                      onClick={handleStartTitleEdit}
                      aria-label={t('Edit institute title', 'संस्थान का नाम संपादित करें', 'Idare ka naam edit karein', 'ادارے کا نام ترمیم کریں')}
                      className="p-2 rounded-xl text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-colors cursor-pointer shrink-0"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <p className={`text-slate-500 mt-1 tabular-nums ${isUrdu ? 'text-sm leading-[1.8]' : 'text-xs'}`}>
                  {t('Student Directory', 'छात्र डायरेक्टरी', 'Talaba Directory', 'طلباء ڈائریکٹری')} ·{' '}
                  {students.length} {t('active', 'सक्रिय', 'active', 'فعال')} ·{' '}
                  {trashedStudents.length} {t('in trash', 'ट्रैश में', 'trash mein', 'بن میں')}
                </p>
              </div>
            </div>

            {/* Header Actions: Single Print & Logout */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrint}
                title={t('Print active students', 'सक्रिय छात्र प्रिंट करें', 'Active students print karein', 'فعال طلباء پرنٹ کریں')}
                className="min-h-[42px] px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs whitespace-nowrap"
              >
                <Printer className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{t('Print', 'प्रिंट', 'Print', 'پرنٹ')}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[42px] px-3.5 py-2 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-700 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>{t('Logout', 'लॉगआउट', 'Logout', 'لاگ آؤٹ')}</span>
              </button>
            </div>
          </div>

          {/* Language Switcher Row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 me-1">
              <Globe2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{t('Language:', 'भाषा:', 'Zabaan:', 'زبان:')}</span>
            </span>
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = script === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleLanguageChange(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                    active
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Management Toolbar (+ Add Student, New Batch) & Active / Recycle Bin Tabs */}
          <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openAddStudentForm}
                className="min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{t('+ Add Student', '+ नया छात्र जोड़ें', '+ Add Student', '+ نیا طالبِ علم')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setNewBatchOpen((prev) => !prev);
                }}
                className="min-h-[42px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <FolderPlus className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{t('New Batch', 'नया बैच', 'Naya Batch', 'نیا بیچ')}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab('active')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                  activeTab === 'active'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span className="tabular-nums">
                  {t('Active', 'सक्रिय', 'Active', 'فعال')} ({students.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setActiveTab('trash');
                }}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                  activeTab === 'trash'
                    ? 'bg-white text-rose-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span className="tabular-nums">
                  {t('Recycle Bin', 'रीसायकल बिन', 'Trash', 'ری سائیکل بن')} ({trashedStudents.length})
                </span>
              </button>
            </div>
          </div>

          {statusNotice && (
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-800"
            >
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{statusNotice}</span>
            </div>
          )}
        </div>

        {/* Inline Single-Column Vertical New Batch Form */}
        {newBatchOpen && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            <form onSubmit={handleCreateBatch} className="flex flex-col gap-4 max-w-xl">
              <h2 className={`font-black text-slate-900 ${isUrdu ? 'text-xl leading-[1.7]' : 'text-base'}`}>
                {t('Create New Batch', 'नया बैच बनाएँ', 'Naya Batch Banayein', 'نیا بیچ بنائیں')}
              </h2>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="sd-new-batch" className="text-xs font-black text-slate-700">
                  {t('Batch Name', 'बैच का नाम', 'Batch ka Naam', 'بیچ کا نام')}
                </label>
                <input
                  id="sd-new-batch"
                  type="text"
                  autoFocus
                  value={newBatchName}
                  onChange={(e) => setNewBatchName(e.target.value)}
                  placeholder={t('e.g. Hifz Batch A', 'जैसे: Hifz Batch A', 'Jaise: Hifz Batch A', 'مثلاً: Hifz Batch A')}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700"
                />
              </div>
              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="submit"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black cursor-pointer transition-colors"
                >
                  {t('Save Batch', 'बैच सहेजें', 'Batch Save Karein', 'بیچ محفوظ کریں')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewBatchOpen(false);
                    setNewBatchName('');
                  }}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold cursor-pointer transition-colors"
                >
                  {t('Cancel', 'रद्द करें', 'Cancel', 'منسوخ')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Single-Column Vertical Stacked Add / Edit Student Form (Inline Above Table) */}
        {formOpen && (
          <div
            ref={formCardRef}
            className="bg-white rounded-3xl p-5 sm:p-7 border border-emerald-200 shadow-xs"
          >
            <form onSubmit={handleSaveStudentForm} className="flex flex-col gap-4 max-w-xl">
              <div className="pb-3 border-b border-slate-100">
                <h2 className={`font-black text-slate-900 ${isUrdu ? 'text-2xl leading-[1.7]' : 'text-lg'}`}>
                  {editingStudentId
                    ? t('Edit Student Record', 'छात्र रिकॉर्ड संपादित करें', 'Student Record Edit Karein', 'طالبِ علم ریکارڈ ترمیم کریں')
                    : t('Add New Student', 'नया छात्र जोड़ें', 'Naya Student Jodein', 'نیا طالبِ علم شامل کریں')}
                </h2>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sd-form-name" className="text-xs font-black text-slate-700">
                  {printHeaders.name} <span className="text-rose-600">*</span>
                </label>
                <input
                  id="sd-form-name"
                  type="text"
                  autoFocus
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={t('Enter student name', 'छात्र का नाम दर्ज करें', 'Student ka naam likhein', 'طالبِ علم کا نام لکھیں')}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sd-form-father" className="text-xs font-black text-slate-700">
                  {printHeaders.fatherName}
                </label>
                <input
                  id="sd-form-father"
                  type="text"
                  value={formFatherName}
                  onChange={(e) => setFormFatherName(e.target.value)}
                  placeholder={t("Enter father's name", 'वालिद का नाम दर्ज करें', 'Walid ka naam likhein', 'والد کا نام لکھیں')}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sd-form-mobile" className="text-xs font-black text-slate-700">
                  {printHeaders.mobile}
                </label>
                <input
                  id="sd-form-mobile"
                  type="tel"
                  dir="ltr"
                  value={formMobile}
                  onChange={(e) => setFormMobile(e.target.value)}
                  placeholder="9876543210"
                  className={`w-full min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-base font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700 ${
                    rtl ? 'text-right' : 'text-left'
                  }`}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sd-form-batch" className="text-xs font-black text-slate-700">
                  {printHeaders.batch}
                </label>
                <input
                  id="sd-form-batch"
                  type="text"
                  list="sd-form-batch-options"
                  value={formBatch}
                  onChange={(e) => setFormBatch(e.target.value)}
                  placeholder={DEFAULT_BATCH_NAME}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700"
                />
                <datalist id="sd-form-batch-options">
                  {batches.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-800"
                >
                  {formError}
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="submit"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    {editingStudentId
                      ? t('Save Changes', 'बदलाव सहेजें', 'Badlav Save Karein', 'تبدیلیاں محفوظ کریں')
                      : t('Save Student', 'छात्र सहेजें', 'Student Save Karein', 'طالبِ علم محفوظ کریں')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={closeStudentForm}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4 shrink-0" />
                  <span>{t('Cancel', 'रद्द करें', 'Cancel', 'منسوخ')}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Active Directory or Recycle Bin / Trash Table */}
        <StudentTable
          mode={activeTab}
          script={script}
          students={activeTab === 'active' ? students : trashedStudents}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onEditStudent={openEditStudentForm}
          onSoftDeleteStudent={handleSoftDeleteStudent}
          onRestoreStudent={handleRestoreStudent}
          onPermanentDeleteStudent={handlePermanentDeleteStudent}
        />
      </div>

      {/* Print-Only Layout: Strictly Active (Non-Deleted) Students, Pure White, Repeating Header & 6% Watermark */}
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className={`hidden print:block student-directory-print-sheet bg-white ${fontClass}`}
      >
        <div aria-hidden="true" className="student-print-watermark">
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

        <div className="student-print-fixed-header flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-0.5">
            <h2
              className={`font-black text-slate-900 break-words [overflow-wrap:anywhere] ${
                isUrdu
                  ? 'text-xl leading-[1.6]'
                  : 'text-[clamp(1rem,2.4vw,1.35rem)] leading-tight'
              }`}
            >
              {activeInstituteTitle}
            </h2>
            <p className="text-[10px] font-bold text-slate-600 tabular-nums">
              {t('Student Directory', 'छात्र डायरेक्टरी', 'Talaba Directory', 'طلباء ڈائریکٹری')} ·{' '}
              {students.length} {t('students', 'छात्र', 'talaba', 'طلباء')} ·{' '}
              {new Date().toLocaleDateString('en-GB')}
            </p>
          </div>

          <div
            dir="ltr"
            className="student-print-latin inline-flex items-center gap-2 shrink-0 text-right"
          >
            <span className="text-[11px] font-black text-slate-900 whitespace-nowrap">
              {BRAND_WATERMARK_TEXT}
            </span>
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
              className="w-8 h-8 rounded-full object-contain border border-slate-300 bg-white shrink-0"
            />
          </div>
        </div>

        <div className="student-print-table-wrap">
          <table className="student-print-table w-full border-collapse text-xs">
            <thead>
              <tr className="student-print-header-spacer" aria-hidden="true">
                <td colSpan={5} />
              </tr>
              <tr className="student-print-col-row">
                <th className="border border-slate-400 px-2 py-2 text-start font-black text-slate-900 w-10">
                  {printHeaders.serial}
                </th>
                <th className="border border-slate-400 px-2.5 py-2 text-start font-black text-slate-900">
                  {printHeaders.name}
                </th>
                <th className="border border-slate-400 px-2.5 py-2 text-start font-black text-slate-900">
                  {printHeaders.fatherName}
                </th>
                <th className="border border-slate-400 px-2.5 py-2 text-start font-black text-slate-900">
                  {printHeaders.mobile}
                </th>
                <th className="border border-slate-400 px-2.5 py-2 text-start font-black text-slate-900">
                  {printHeaders.batch}
                </th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="border border-slate-400 px-3 py-8 text-center text-slate-500"
                  >
                    {t(
                      'No active student records found.',
                      'कोई सक्रिय छात्र रिकॉर्ड उपलब्ध नहीं है।',
                      'Koi active student record maujood nahi hai.',
                      'کوئی فعال طالبِ علم ریکارڈ موجود نہیں ہے۔'
                    )}
                  </td>
                </tr>
              ) : (
                students.map((student, idx) => (
                  <tr key={student.id}>
                    <td className="border border-slate-400 px-2 py-1.5 font-mono tabular-nums text-slate-900">
                      {idx + 1}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-1.5 font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
                      {transliterateText(student.fields.name || '', script) || '—'}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-1.5 text-slate-900 break-words [overflow-wrap:anywhere]">
                      {transliterateText(student.fields.fatherName || '', script) || '—'}
                    </td>
                    <td
                      dir="ltr"
                      className={`border border-slate-400 px-2.5 py-1.5 font-mono tabular-nums text-slate-900 whitespace-nowrap ${
                        rtl ? 'text-right' : 'text-left'
                      }`}
                    >
                      {(student.fields.mobile || '').trim() || '—'}
                    </td>
                    <td className="border border-slate-400 px-2.5 py-1.5 text-slate-900 break-words [overflow-wrap:anywhere]">
                      {transliterateText(student.batch || student.fields.batch || '', script) || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentDirectoryModule;
