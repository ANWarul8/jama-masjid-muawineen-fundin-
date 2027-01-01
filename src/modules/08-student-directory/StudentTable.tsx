import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Pencil,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_BATCH_NAME,
  getColumnDisplayLabel,
  isRtlScript,
  normalizeBatchName,
  sanitizeCellText,
  transliterateText,
  type DirectoryColumn,
  type DirectoryScript,
  type StudentRecord,
} from './TransliterationUtil';

interface StudentTableProps {
  script: DirectoryScript;
  columns: DirectoryColumn[];
  students: StudentRecord[];
  batches: string[];
  onUpdateCell: (studentId: string, columnId: string, value: string) => void;
  onRenameHeader: (columnId: string, nextLabel: string) => void;
  onDeleteStudent: (studentId: string) => void;
  onQuickAddInBatch: (batchName: string) => void;
  onPrintBatch: (batchName: string) => void;
}

export const StudentTable: React.FC<StudentTableProps> = ({
  script,
  columns,
  students,
  batches,
  onUpdateCell,
  onRenameHeader,
  onDeleteStudent,
  onQuickAddInBatch,
  onPrintBatch,
}) => {
  const rtl = isRtlScript(script);
  const isUrdu = script === 'ur';
  const isHindi = script === 'hi';
  const isRoman = script === 'roman';

  const t = (ur: string, hi: string, roman: string, en: string) =>
    isUrdu ? ur : isHindi ? hi : isRoman ? roman : en;

  const visibleColumns = useMemo(
    () => columns.filter((col) => col.visible !== false),
    [columns]
  );

  const [editingHeaderId, setEditingHeaderId] = useState<string | null>(null);
  const [headerDraft, setHeaderDraft] = useState('');

  const [editingCell, setEditingCell] = useState<{
    studentId: string;
    columnId: string;
  } | null>(null);
  const [cellDraft, setCellDraft] = useState('');

  const [collapsedBatches, setCollapsedBatches] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Always grouped by batch, with protected QURAAN SHAREEF batch first
  const groupedSections = useMemo(() => {
    const map = new Map<string, StudentRecord[]>();
    map.set(DEFAULT_BATCH_NAME, []);
    for (const b of batches) {
      const normalized = normalizeBatchName(b);
      if (!map.has(normalized)) map.set(normalized, []);
    }
    for (const s of students) {
      const normalized = normalizeBatchName(s.batch);
      const list = map.get(normalized) ?? [];
      list.push(s);
      map.set(normalized, list);
    }
    return Array.from(map.entries()).map(([batch, rows]) => ({ batch, rows }));
  }, [batches, students]);

  const startHeaderEdit = (col: DirectoryColumn) => {
    setEditingHeaderId(col.id);
    setHeaderDraft(col.label);
  };

  const commitHeaderEdit = (colId: string) => {
    const clean = sanitizeCellText(headerDraft, 64).trim();
    if (clean) {
      onRenameHeader(colId, clean);
    }
    setEditingHeaderId(null);
  };

  const startCellEdit = (student: StudentRecord, col: DirectoryColumn) => {
    const raw = col.id === 'batch' ? student.batch : student.fields[col.id] || '';
    setEditingCell({ studentId: student.id, columnId: col.id });
    setCellDraft(raw);
  };

  const commitCellEdit = (studentId: string, colId: string) => {
    const nextValue = sanitizeCellText(cellDraft);
    onUpdateCell(studentId, colId, nextValue);
    if (colId === 'batch') {
      // Auto-expand destination group so user immediately sees the student move
      const destBatch = normalizeBatchName(nextValue);
      setCollapsedBatches((prev) =>
        prev[destBatch] ? { ...prev, [destBatch]: false } : prev
      );
    }
    setEditingCell(null);
  };

  const toggleBatchCollapse = (batch: string) => {
    setCollapsedBatches((prev) => ({ ...prev, [batch]: !prev[batch] }));
  };

  const renderTableRows = (rows: StudentRecord[], batchName: string) => {
    if (rows.length === 0) {
      return (
        <tr>
          <td
            colSpan={visibleColumns.length + 2}
            className="px-4 py-7 text-center text-xs text-[#78716C]"
          >
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
              <span>
                {t(
                  'اس بیچ میں ابھی کوئی طالبِ علم درج نہیں ہے۔',
                  'इस बैच में अभी कोई छात्र दर्ज नहीं है।',
                  'Is batch mein abhi koi student nahi hai.',
                  'No students in this batch yet.'
                )}
              </span>
              <button
                type="button"
                onClick={() => onQuickAddInBatch(batchName)}
                className="min-h-[34px] px-3 rounded-lg bg-[#064E3B] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('طالبِ علم شامل کریں', 'छात्र जोड़ें', 'Add Student', 'Add Student')}</span>
              </button>
            </div>
          </td>
        </tr>
      );
    }

    return rows.map((student, idx) => (
      <tr
        key={student.id}
        className="border-t border-[#E6DBC2] hover:bg-[#FBF6EC]/70 transition-colors"
      >
        <td className="px-3 py-2.5 text-xs font-mono font-bold text-[#78716C] tabular-nums whitespace-nowrap align-middle w-12">
          {String(idx + 1).padStart(2, '0')}
        </td>
        {visibleColumns.map((col) => {
          const isEditing =
            editingCell?.studentId === student.id && editingCell?.columnId === col.id;
          const isBatchCol = col.id === 'batch' || col.type === 'batch';
          const storedVal = isBatchCol ? student.batch : student.fields[col.id] || '';
          const displayVal =
            col.type === 'tel' ? storedVal : transliterateText(storedVal, script);

          return (
            <td
              key={col.id}
              className="px-2.5 py-2 align-middle min-w-[145px] max-w-[260px]"
            >
              {isEditing ? (
                <input
                  type={col.type === 'tel' ? 'tel' : 'text'}
                  list={isBatchCol ? 'sd-batch-datalist' : undefined}
                  autoFocus
                  value={cellDraft}
                  onChange={(e) => setCellDraft(e.target.value)}
                  onBlur={() => commitCellEdit(student.id, col.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    } else if (e.key === 'Escape') {
                      setEditingCell(null);
                    }
                  }}
                  placeholder={isBatchCol ? DEFAULT_BATCH_NAME : undefined}
                  className="w-full min-h-[36px] px-2.5 rounded-lg bg-white border-2 border-[#064E3B] text-sm text-stone-900 focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => startCellEdit(student, col)}
                  title={
                    isBatchCol
                      ? t(
                          'اس طالبِ علم کا بیچ بدلنے کے لیے کلک کریں',
                          'इस छात्र का बैच बदलने के लिए क्लिक करें',
                          'Is student ka batch badalne ke liye click karein',
                          'Click to edit this student batch inline'
                        )
                      : t(
                          'ترمیم کے لیے کلک کریں',
                          'एडिट करने के लिए क्लिक करें',
                          'Edit karne ke liye click karein',
                          'Click to edit inline'
                        )
                  }
                  className="group w-full min-h-[36px] px-2 py-1 rounded-lg hover:bg-[#F2E9D6]/85 text-start flex items-center justify-between gap-2 cursor-text transition-colors"
                >
                  <span
                    className={`truncate ${
                      col.type === 'tel'
                        ? 'font-mono text-xs sm:text-[13px] tabular-nums text-stone-800'
                        : col.id === 'name'
                          ? isUrdu
                            ? 'text-lg font-bold text-[#064E3B]'
                            : 'text-sm font-bold text-[#064E3B]'
                          : isBatchCol
                            ? isUrdu
                              ? 'text-base font-bold text-[#92400E]'
                              : 'text-xs font-bold text-[#92400E]'
                            : isUrdu
                              ? 'text-base text-stone-800'
                              : 'text-sm text-stone-800'
                    }`}
                  >
                    {displayVal || (
                      <span className="text-stone-400 italic text-xs">—</span>
                    )}
                  </span>
                  <Pencil
                    className={`w-3 h-3 text-[#B45309] shrink-0 transition-opacity ${
                      isBatchCol
                        ? 'opacity-45 group-hover:opacity-100'
                        : 'opacity-0 group-hover:opacity-80'
                    }`}
                  />
                </button>
              )}
            </td>
          );
        })}
        <td className="px-2.5 py-2 text-center align-middle whitespace-nowrap w-20">
          {confirmDeleteId === student.id ? (
            <button
              type="button"
              onClick={() => {
                onDeleteStudent(student.id);
                setConfirmDeleteId(null);
              }}
              className="min-h-[34px] px-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-black cursor-pointer"
            >
              {t('حذف؟', 'हटाएँ?', 'Delete?', 'Delete?')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDeleteId(student.id)}
              aria-label="Delete student"
              className="w-9 h-9 rounded-lg hover:bg-rose-50 text-stone-400 hover:text-rose-700 inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </td>
      </tr>
    ));
  };

  const renderHeaderRow = () => (
    <thead className="bg-[#F2E9D6] border-b border-[#D8C9AA]">
      <tr>
        <th className="px-3 py-2.5 text-start text-[11px] font-black text-[#57534E] uppercase w-12">
          #
        </th>
        {visibleColumns.map((col) => {
          const isEditing = editingHeaderId === col.id;
          return (
            <th
              key={col.id}
              className="px-2.5 py-2 text-start text-xs font-black text-[#064E3B] whitespace-nowrap"
            >
              {isEditing ? (
                <input
                  type="text"
                  autoFocus
                  value={headerDraft}
                  onChange={(e) => setHeaderDraft(e.target.value)}
                  onBlur={() => commitHeaderEdit(col.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    } else if (e.key === 'Escape') {
                      setEditingHeaderId(null);
                    }
                  }}
                  className="w-full min-h-[32px] px-2 rounded-md bg-white border-2 border-[#064E3B] text-xs font-bold text-stone-900 focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => startHeaderEdit(col)}
                  title={t(
                    'کالم ہیڈر کا نام تبدیل کرنے کے لیے کلک کریں',
                    'कॉलम हेडर का नाम बदलने के लिए क्लिक करें',
                    'Header rename karne ke liye click karein',
                    'Click to rename column header inline'
                  )}
                  className="group inline-flex items-center gap-1.5 px-1.5 py-1 rounded hover:bg-white/65 cursor-pointer transition-colors"
                >
                  <span className={isUrdu ? 'text-base leading-normal' : 'text-xs'}>
                    {getColumnDisplayLabel(col, script)}
                  </span>
                  <Pencil className="w-3 h-3 text-[#B45309] opacity-50 group-hover:opacity-100 shrink-0" />
                </button>
              )}
            </th>
          );
        })}
        <th className="px-2.5 py-2.5 text-center text-[11px] font-black text-[#57534E] w-20">
          {t('عمل', 'क्रिया', 'Action', 'Action')}
        </th>
      </tr>
    </thead>
  );

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="space-y-4">
      <datalist id="sd-batch-datalist">
        {batches.map((b) => (
          <option key={b} value={b} />
        ))}
      </datalist>

      {groupedSections.map(({ batch, rows }) => {
        const isCollapsed = Boolean(collapsedBatches[batch]);
        const isProtectedBatch = batch.toUpperCase() === DEFAULT_BATCH_NAME;

        return (
          <section
            key={batch}
            className="bg-white rounded-2xl border border-[#D8C9AA] overflow-hidden shadow-xs"
          >
            {/* Collapsible Roster Batch Header */}
            <div className="bg-[#FBF6EC] px-4 py-3 border-b border-[#D8C9AA] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleBatchCollapse(batch)}
                className="flex items-center gap-2 text-start cursor-pointer min-w-0 flex-1"
              >
                {isCollapsed ? (
                  <ChevronRight className={`w-4 h-4 text-[#064E3B] shrink-0 ${rtl ? 'rotate-180' : ''}`} />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#064E3B] shrink-0" />
                )}
                <h3
                  className={`font-black text-[#064E3B] truncate ${
                    isUrdu ? 'text-xl leading-relaxed' : 'text-sm sm:text-base tracking-tight'
                  }`}
                >
                  {transliterateText(batch, script)}
                </h3>
                <span className="text-xs font-mono font-bold text-[#78716C] tabular-nums whitespace-nowrap">
                  · {rows.length} {t('طلباء', 'छात्र', 'students', 'students')}
                </span>
                {isProtectedBatch && (
                  <span className="text-[11px] font-bold text-[#92400E] whitespace-nowrap">
                    · {t('محفوظ بیچ', 'सुरक्षित बैच', 'Protected', 'Protected')}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onPrintBatch(batch)}
                  title={t('اس بیچ کو پرنٹ کریں', 'इस बैच को प्रिंट करें', 'Is batch ko print karein', 'Print this batch')}
                  className="min-h-[34px] px-2.5 rounded-lg bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#064E3B] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t('پرنٹ', 'प्रिंट', 'Print', 'Print')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onQuickAddInBatch(batch)}
                  className="min-h-[34px] px-3 rounded-lg bg-[#064E3B] hover:bg-[#053D2E] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('شامل کریں', 'जोड़ें', 'Add', 'Add')}</span>
                </button>
              </div>
            </div>

            {!isCollapsed && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse min-w-[680px]">
                  {renderHeaderRow()}
                  <tbody>{renderTableRows(rows, batch)}</tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
