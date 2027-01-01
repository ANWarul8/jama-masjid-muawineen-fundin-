import React, { useState } from 'react';
import {
  AlertCircle,
  Edit3,
  Loader2,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import {
  isRtlScript,
  transliterateText,
  type DirectoryScript,
  type StudentRecord,
  type TrashedStudentRecord,
} from './TransliterationUtil';

interface StudentTableProps {
  mode: 'active' | 'trash';
  script: DirectoryScript;
  students: Array<StudentRecord | TrashedStudentRecord>;
  isLoading: boolean;
  errorMessage: string | null;
  onEditStudent?: (student: StudentRecord) => void;
  onSoftDeleteStudent?: (studentId: string) => void;
  onRestoreStudent?: (studentId: string) => void;
  onPermanentDeleteStudent?: (studentId: string) => void;
}

const COLUMN_HEADERS: Record<
  DirectoryScript,
  {
    serial: string;
    name: string;
    fatherName: string;
    mobile: string;
    batch: string;
    actions: string;
  }
> = {
  en: {
    serial: '#',
    name: 'Name',
    fatherName: "Father's Name",
    mobile: 'Mobile Number',
    batch: 'Batch',
    actions: 'Actions',
  },
  hi: {
    serial: '#',
    name: 'नाम',
    fatherName: 'वालिद का नाम',
    mobile: 'मोबाइल नंबर',
    batch: 'बैच',
    actions: 'क्रिया',
  },
  roman: {
    serial: '#',
    name: 'Naam',
    fatherName: 'Walid ka Naam',
    mobile: 'Mobile Number',
    batch: 'Batch',
    actions: 'Action',
  },
  ur: {
    serial: '#',
    name: 'نام',
    fatherName: 'والد کا نام',
    mobile: 'موبائل نمبر',
    batch: 'بیچ',
    actions: 'عمل',
  },
};

export const StudentTable: React.FC<StudentTableProps> = ({
  mode,
  script,
  students,
  isLoading,
  errorMessage,
  onEditStudent,
  onSoftDeleteStudent,
  onRestoreStudent,
  onPermanentDeleteStudent,
}) => {
  const [confirmPermanentId, setConfirmPermanentId] = useState<string | null>(null);

  const rtl = isRtlScript(script);
  const isUrdu = script === 'ur';
  const isHindi = script === 'hi';
  const isRoman = script === 'roman';

  const t = (en: string, hi: string, roman: string, ur: string) =>
    isUrdu ? ur : isHindi ? hi : isRoman ? roman : en;

  const headers = COLUMN_HEADERS[script];

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        dir={rtl ? 'rtl' : 'ltr'}
        className="bg-white rounded-3xl border border-slate-200/80 shadow-xs px-6 py-14 flex flex-col items-center justify-center text-center gap-3"
      >
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <p className={`font-bold text-slate-800 ${isUrdu ? 'text-lg leading-[1.8]' : 'text-sm'}`}>
          {t(
            'Loading student directory…',
            'छात्र डायरेक्टरी लोड हो रही है…',
            'Talaba directory load ho rahi hai…',
            'طلباء ڈائریکٹری لوڈ ہو رہی ہے…'
          )}
        </p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div
        role="alert"
        dir={rtl ? 'rtl' : 'ltr'}
        className="bg-rose-50 rounded-3xl border border-rose-200 shadow-xs px-6 py-10 flex flex-col items-center justify-center text-center gap-3"
      >
        <div className="w-12 h-12 rounded-2xl bg-white border border-rose-200 text-rose-700 flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <p className={`font-black text-rose-900 ${isUrdu ? 'text-xl leading-[1.8]' : 'text-base'}`}>
          {t(
            'Unable to load student records',
            'छात्र रिकॉर्ड लोड नहीं हो सके',
            'Talaba records load nahi ho sake',
            'طلباء کا ریکارڈ لوڈ نہیں ہو سکا'
          )}
        </p>
        <p className={`text-rose-800 max-w-md ${isUrdu ? 'text-base leading-[1.8]' : 'text-xs sm:text-sm'}`}>
          {errorMessage}
        </p>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className="bg-white rounded-3xl border border-slate-200/80 shadow-xs px-6 py-14 flex flex-col items-center justify-center text-center gap-3"
      >
        <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center">
          {mode === 'trash' ? <Trash2 className="w-6 h-6" /> : <Users className="w-6 h-6" />}
        </div>
        <p className={`font-black text-slate-900 ${isUrdu ? 'text-xl leading-[1.8]' : 'text-base'}`}>
          {mode === 'trash'
            ? t(
                'Recycle Bin is empty',
                'रीसायकल बिन खाली है',
                'Recycle Bin khaali hai',
                'ری سائیکل بن خالی ہے'
              )
            : t(
                'No active student records yet',
                'अभी कोई सक्रिय छात्र रिकॉर्ड नहीं है',
                'Abhi koi active student record nahi hai',
                'ابھی کوئی فعال طالبِ علم ریکارڈ نہیں ہے'
              )}
        </p>
        <p className={`text-slate-500 max-w-md ${isUrdu ? 'text-base leading-[1.8]' : 'text-xs sm:text-sm'}`}>
          {mode === 'trash'
            ? t(
                'Deleted students appear here and can be restored anytime.',
                'हटाए गए छात्र यहाँ दिखाई देते हैं और कभी भी वापस लाए जा सकते हैं।',
                'Hataye gaye talaba yahan dikhte hain aur kabhi bhi restore ho sakte hain.',
                'حذف کیے گئے طلباء یہاں نظر آتے ہیں اور کسی بھی وقت بحال کیے جا سکتے ہیں۔'
              )
            : t(
                'Click "+ Add Student" above to add a student record.',
                'नया छात्र जोड़ने के लिए ऊपर "+ नया छात्र जोड़ें" बटन दबाएँ।',
                'Naya student jodne ke liye upar "+ Add Student" button dabayein.',
                'نیا طالبِ علم شامل کرنے کے لیے اوپر "+ نیا طالبِ علم" بٹن دبائیں۔'
              )}
        </p>
      </div>
    );
  }

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse min-w-[680px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3.5 text-start text-xs font-black text-slate-500 tabular-nums w-14">
                {headers.serial}
              </th>
              <th
                className={`px-4 py-3.5 text-start font-black text-slate-700 ${
                  isUrdu ? 'text-base leading-normal' : 'text-xs uppercase tracking-wider'
                }`}
              >
                {headers.name}
              </th>
              <th
                className={`px-4 py-3.5 text-start font-black text-slate-700 ${
                  isUrdu ? 'text-base leading-normal' : 'text-xs uppercase tracking-wider'
                }`}
              >
                {headers.fatherName}
              </th>
              <th
                className={`px-4 py-3.5 text-start font-black text-slate-700 ${
                  isUrdu ? 'text-base leading-normal' : 'text-xs uppercase tracking-wider'
                }`}
              >
                {headers.mobile}
              </th>
              <th
                className={`px-4 py-3.5 text-start font-black text-slate-700 ${
                  isUrdu ? 'text-base leading-normal' : 'text-xs uppercase tracking-wider'
                }`}
              >
                {headers.batch}
              </th>
              <th
                className={`px-4 py-3.5 text-center font-black text-slate-700 whitespace-nowrap ${
                  isUrdu ? 'text-base leading-normal' : 'text-xs uppercase tracking-wider'
                }`}
              >
                {headers.actions}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((student, idx) => {
              const nameVal = transliterateText(student.fields.name || '', script);
              const fatherVal = transliterateText(student.fields.fatherName || '', script);
              const mobileVal = (student.fields.mobile || '').trim();
              const batchVal = transliterateText(student.batch || student.fields.batch || '', script);
              const confirmingDelete = confirmPermanentId === student.id;

              return (
                <tr key={student.id} className="hover:bg-emerald-50/35 transition-colors">
                  <td className="px-4 py-3.5 text-xs font-mono font-bold text-slate-400 tabular-nums align-middle">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td
                    className={`px-4 py-3.5 font-bold text-slate-900 align-middle break-words [overflow-wrap:anywhere] ${
                      isUrdu ? 'text-lg leading-[1.8]' : 'text-sm'
                    }`}
                  >
                    {nameVal || '—'}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-slate-700 align-middle break-words [overflow-wrap:anywhere] ${
                      isUrdu ? 'text-base leading-[1.8]' : 'text-sm'
                    }`}
                  >
                    {fatherVal || '—'}
                  </td>
                  <td
                    dir="ltr"
                    className={`px-4 py-3.5 font-mono text-xs sm:text-[13px] font-semibold text-slate-700 tabular-nums align-middle whitespace-nowrap ${
                      rtl ? 'text-right' : 'text-left'
                    }`}
                  >
                    {mobileVal || '—'}
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-800 font-bold break-words [overflow-wrap:anywhere] ${
                        isUrdu ? 'text-sm leading-relaxed' : 'text-xs'
                      }`}
                    >
                      {batchVal || '—'}
                    </span>
                  </td>
                  <td className="px-3 py-3 align-middle text-center whitespace-nowrap">
                    {mode === 'active' ? (
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditStudent?.(student)}
                          title={t('Edit', 'संपादित करें', 'Edit', 'ترمیم')}
                          aria-label={t('Edit student', 'छात्र संपादित करें', 'Student edit karein', 'طالبِ علم ترمیم کریں')}
                          className="min-h-[36px] px-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 shrink-0" />
                          <span>{t('Edit', 'एडिट', 'Edit', 'ترمیم')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSoftDeleteStudent?.(student.id)}
                          title={t('Move to Recycle Bin', 'रीसायकल बिन में भेजें', 'Recycle Bin mein bhejein', 'ری سائیکل بن میں بھیجیں')}
                          aria-label={t('Delete student', 'छात्र हटाएँ', 'Student hatayein', 'طالبِ علم حذف کریں')}
                          className="min-h-[36px] px-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{t('Delete', 'हटाएँ', 'Delete', 'حذف')}</span>
                        </button>
                      </div>
                    ) : confirmingDelete ? (
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onPermanentDeleteStudent?.(student.id);
                            setConfirmPermanentId(null);
                          }}
                          className="min-h-[36px] px-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black cursor-pointer"
                        >
                          {t('Confirm', 'पक्का हटाएँ', 'Confirm', 'تصدیق')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmPermanentId(null)}
                          className="min-h-[36px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          {t('Cancel', 'रद्द', 'Cancel', 'منسوخ')}
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onRestoreStudent?.(student.id)}
                          className="min-h-[36px] px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                          <span>{t('Restore', 'वापस लाएँ', 'Restore', 'بحال')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmPermanentId(student.id)}
                          className="min-h-[36px] px-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{t('Permanent Delete', 'हमेशा हटाएँ', 'Permanent Delete', 'مستقل حذف')}</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
