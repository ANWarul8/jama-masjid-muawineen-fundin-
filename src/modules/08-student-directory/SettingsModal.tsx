import React, { useState } from 'react';
import {
  Columns3,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_AUTH_ID,
  DEFAULT_AUTH_PASSWORD,
  isRtlScript,
  resetDirectoryCredentialsToDefault,
  sanitizeCellText,
  updateDirectoryCredentials,
  type ColumnFieldType,
  type DirectoryAuthRecord,
  type DirectoryColumn,
  type DirectoryScript,
} from './TransliterationUtil';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  script: DirectoryScript;
  columns: DirectoryColumn[];
  onUpdateColumns: (nextColumns: DirectoryColumn[]) => void;
  authRecord: DirectoryAuthRecord;
  onAuthUpdated: (nextAuth: DirectoryAuthRecord) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  script,
  columns,
  onUpdateColumns,
  authRecord,
  onAuthUpdated,
}) => {
  const rtl = isRtlScript(script);
  const isUrdu = script === 'ur';
  const isHindi = script === 'hi';
  const isRoman = script === 'roman';

  const t = (ur: string, hi: string, roman: string, en: string) =>
    isUrdu ? ur : isHindi ? hi : isRoman ? roman : en;

  const [activeTab, setActiveTab] = useState<'columns' | 'security'>('columns');

  // Column manager state
  const [newColLabel, setNewColLabel] = useState('');
  const [newColType, setNewColType] = useState<ColumnFieldType>('text');
  const [colError, setColError] = useState<string | null>(null);
  const [colNotice, setColNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Account & Password state
  const [newUsername, setNewUsername] = useState(authRecord.username || DEFAULT_AUTH_ID);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [secBusy, setSecBusy] = useState(false);
  const [secError, setSecError] = useState<string | null>(null);
  const [secNotice, setSecNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddColumn = (e: React.FormEvent) => {
    e.preventDefault();
    setColError(null);
    setColNotice(null);

    const cleanLabel = sanitizeCellText(newColLabel, 64).trim();
    if (!cleanLabel) {
      setColError(
        t(
          'کالم کا نام لکھیں۔',
          'कॉलम का नाम लिखें।',
          'Column ka naam likhein.',
          'Please enter a column name.'
        )
      );
      return;
    }

    const baseSlug =
      cleanLabel
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || 'custom';
    const existingIds = new Set(columns.map((c) => c.id));
    let id = baseSlug;
    let suffix = 1;
    while (existingIds.has(id)) {
      suffix += 1;
      id = `${baseSlug}_${suffix}`;
    }

    const nextCols: DirectoryColumn[] = [
      ...columns,
      {
        id,
        label: cleanLabel,
        type: newColType,
        protected: false,
        visible: true,
      },
    ];
    onUpdateColumns(nextCols);
    setNewColLabel('');
    setNewColType('text');
    setColNotice(
      t(
        'نیا کالم شامل اور محفوظ ہو گیا۔',
        'नया कॉलम जुड़ गया और सेव हो गया।',
        'Naya column jood gaya aur save ho gaya.',
        'New column added and saved.'
      )
    );
  };

  const handleRenameColumn = (colId: string, nextLabel: string) => {
    const clean = sanitizeCellText(nextLabel, 64);
    if (!clean.trim()) return;
    onUpdateColumns(
      columns.map((col) =>
        col.id === colId
          ? {
              ...col,
              label: clean,
              labels: col.labels ? { ...col.labels, [script]: clean } : undefined,
            }
          : col
      )
    );
  };

  const handleToggleVisible = (colId: string) => {
    onUpdateColumns(
      columns.map((col) =>
        col.id === colId && !col.protected
          ? { ...col, visible: col.visible === false ? true : false }
          : col
      )
    );
  };

  const handleDeleteColumn = (colId: string) => {
    const target = columns.find((c) => c.id === colId);
    if (!target || target.protected) return;
    onUpdateColumns(columns.filter((c) => c.id !== colId));
    setConfirmDeleteId(null);
    setColNotice(
      t(
        'کالم ہٹا دیا گیا۔ باقی ڈیٹا محفوظ ہے۔',
        'कॉलम हटा दिया गया। बाकी डेटा सुरक्षित है।',
        'Column hata diya gaya. Baaqi data mehfooz hai.',
        'Column removed. Remaining student data is safe.'
      )
    );
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecError(null);
    setSecNotice(null);

    if (!newUsername.trim()) {
      setSecError(
        t(
          'یوزر آئی ڈی خالی نہیں ہو سکتی۔',
          'यूज़र आईडी खाली नहीं हो सकती।',
          'User ID khali nahi ho sakti.',
          'Username cannot be empty.'
        )
      );
      return;
    }
    if (newPassword.length < 3) {
      setSecError(
        t(
          'پاس ورڈ کم از کم 3 حروف یا ہندسوں کا ہونا چاہیے۔',
          'पासवर्ड कम से कम 3 अक्षर/अंक का होना चाहिए।',
          'Password kam az kam 3 characters ka hona chahiye.',
          'Password must be at least 3 characters.'
        )
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecError(
        t(
          'دونوں پاس ورڈ آپس میں نہیں ملتے۔',
          'दोनों पासवर्ड आपस में मेल नहीं खाते।',
          'Dono password match nahi karte.',
          'Passwords do not match.'
        )
      );
      return;
    }

    setSecBusy(true);
    try {
      const updated = await updateDirectoryCredentials(newUsername, newPassword);
      onAuthUpdated(updated);
      setNewPassword('');
      setConfirmPassword('');
      setSecNotice(
        t(
          'نیا آئی ڈی اور پاس ورڈ کامیابی سے لوکل اسٹوریج میں محفوظ ہو گیا۔',
          'नई आईडी और पासवर्ड localStorage में सेव हो गए।',
          'Nayi ID aur Password localStorage mein save ho gaye.',
          'New ID and password saved to localStorage.'
        )
      );
    } catch (err) {
      setSecError(err instanceof Error ? err.message : 'Failed to update credentials.');
    } finally {
      setSecBusy(false);
    }
  };

  const handleResetDefault = async () => {
    setSecBusy(true);
    setSecError(null);
    try {
      const restored = await resetDirectoryCredentialsToDefault();
      onAuthUpdated(restored);
      setNewUsername(DEFAULT_AUTH_ID);
      setNewPassword('');
      setConfirmPassword('');
      setSecNotice(
        t(
          `ڈیفالٹ بحال ہو گیا: ${DEFAULT_AUTH_ID} / ${DEFAULT_AUTH_PASSWORD}`,
          `डिफ़ॉल्ट बहाल हो गया: ${DEFAULT_AUTH_ID} / ${DEFAULT_AUTH_PASSWORD}`,
          `Default reset ho gaya: ${DEFAULT_AUTH_ID} / ${DEFAULT_AUTH_PASSWORD}`,
          `Reset to default: ${DEFAULT_AUTH_ID} / ${DEFAULT_AUTH_PASSWORD}`
        )
      );
    } finally {
      setSecBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-950/65 backdrop-blur-xs p-3 sm:p-4 flex items-center justify-center"
    >
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className={`bg-[#FBF6EC] border border-[#D8C9AA] rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden ${
          isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="bg-[#064E3B] text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base font-black truncate">
              {t(
                'ڈائریکٹری سیٹنگز اور سیکیورٹی',
                'डायरेक्टरी सेटिंग्स व सुरक्षा',
                'Directory Settings & Security',
                'Directory Settings & Security'
              )}
            </h3>
            <p className="text-[11px] text-emerald-100/85 truncate">
              {t(
                'کالم شامل، تبدیل یا حذف کریں اور لاگ ان پاس ورڈ بدلیں',
                'कॉलम जोड़ें/बदलें/हटाएँ व लॉगिन पासवर्ड अपडेट करें',
                'Columns manage karein aur ID / Password badlein',
                'Manage columns and update local login credentials'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-[#D8C9AA] bg-[#F2E9D6]/60 flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('columns')}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'columns'
                ? 'bg-[#064E3B] text-white'
                : 'bg-white text-[#064E3B] border border-[#D8C9AA] hover:bg-[#FBF6EC]'
            }`}
          >
            <Columns3 className="w-3.5 h-3.5" />
            <span>
              {t('کالم مینجمنٹ', 'कॉलम प्रबंधन', 'Columns', 'Columns')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'security'
                ? 'bg-[#064E3B] text-white'
                : 'bg-white text-[#064E3B] border border-[#D8C9AA] hover:bg-[#FBF6EC]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {t('آئی ڈی / پاس ورڈ', 'अकाउंट व पासवर्ड', 'Account & Password', 'Account & Password')}
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'columns' ? (
            <>
              <form onSubmit={handleAddColumn} className="space-y-2.5 pb-4 border-b border-[#D8C9AA]">
                <label className="block text-xs font-bold text-[#064E3B]">
                  {t('نیا کالم شامل کریں', 'नया कॉलम जोड़ें', 'Naya Column Jodein', 'Add New Column')}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newColLabel}
                    onChange={(e) => setNewColLabel(e.target.value)}
                    placeholder={t(
                      'مثلاً: پتہ، داخلہ تاریخ، فیس',
                      'जैसे: पता, प्रवेश तिथि, फ़ीस',
                      'e.g. Address, Admission Date, Fees',
                      'e.g. Address, Age, Admission Date'
                    )}
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-white border border-[#D8C9AA] text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
                  />
                  <select
                    value={newColType}
                    onChange={(e) => setNewColType(e.target.value as ColumnFieldType)}
                    className="min-h-[40px] px-2.5 rounded-xl bg-white border border-[#D8C9AA] text-xs font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
                  >
                    <option value="text">Text</option>
                    <option value="tel">Phone</option>
                  </select>
                  <button
                    type="submit"
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#064E3B] hover:bg-[#053D2E] text-white text-xs font-black inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t('شامل کریں', 'जोड़ें', 'Add', 'Add')}</span>
                  </button>
                </div>
                {colError && (
                  <p className="text-xs font-bold text-rose-700">{colError}</p>
                )}
                {colNotice && (
                  <p className="text-xs font-bold text-emerald-800">{colNotice}</p>
                )}
              </form>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#57534E]">
                  {t(
                    'موجودہ کالم (نام براہِ راست تبدیل کریں)',
                    'मौजूदा कॉलम (नाम सीधे एडिट करें)',
                    'Maujooda Columns (Naam seedhe badlein)',
                    'Existing Columns (Rename inline)'
                  )}
                </p>
                {columns.map((col) => (
                  <div
                    key={col.id}
                    className="bg-white border border-[#D8C9AA] rounded-xl p-2.5 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      defaultValue={col.label}
                      onBlur={(e) => handleRenameColumn(col.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.currentTarget.blur();
                        }
                      }}
                      className="flex-1 min-w-0 min-h-[36px] px-2.5 rounded-lg bg-[#FBF6EC] border border-[#E6DBC2] text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
                    />
                    {col.protected ? (
                      <span className="text-[11px] font-bold text-[#92400E] px-2 whitespace-nowrap">
                        {t('ضروری', 'मुख्य', 'Core', 'Core')}
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleVisible(col.id)}
                          title={col.visible === false ? 'Show column' : 'Hide column'}
                          className="w-9 h-9 rounded-lg border border-[#D8C9AA] bg-white hover:bg-[#F2E9D6] text-[#064E3B] flex items-center justify-center cursor-pointer shrink-0"
                        >
                          {col.visible === false ? (
                            <EyeOff className="w-4 h-4 text-stone-400" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                        {confirmDeleteId === col.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteColumn(col.id)}
                            className="min-h-[36px] px-2.5 rounded-lg bg-rose-700 text-white text-[11px] font-black cursor-pointer whitespace-nowrap"
                          >
                            {t('حذف؟', 'हटाएँ?', 'Confirm', 'Confirm')}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(col.id)}
                            title="Delete column"
                            className="w-9 h-9 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <form onSubmit={handleSaveCredentials} className="space-y-4">
              <div className="rounded-xl bg-[#F2E9D6] border border-[#D8C9AA] px-3.5 py-2.5 text-xs text-[#064E3B] flex flex-wrap items-center justify-between gap-2">
                <span dir="ltr" className="font-mono font-bold">
                  Current ID: {authRecord.username}
                </span>
                <span className="font-bold text-[#92400E]">
                  {authRecord.isDefault
                    ? t('ڈیفالٹ فعال', 'डिफ़ॉल्ट सक्रिय', 'Default Active', 'Default Active')
                    : t('کسٹم محفوظ', 'कस्टम सेव', 'Custom Saved', 'Custom Saved')}
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#064E3B]">
                  {t('نئی یوزر آئی ڈی', 'नई यूज़र आईडी', 'Nayi User ID', 'New Username / ID')}
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#D8C9AA] text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#064E3B]">
                  {t('نیا پاس ورڈ', 'नया पासवर्ड', 'Naya Password', 'New Password')}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#78716C] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••"
                    className="w-full min-h-[42px] ps-9 pe-11 rounded-xl bg-white border border-[#D8C9AA] text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass((p) => !p)}
                    aria-label={showNewPass ? 'Hide password' : 'Show password'}
                    className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg hover:bg-[#F2E9D6] text-[#57534E] flex items-center justify-center cursor-pointer"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#064E3B]">
                  {t(
                    'پاس ورڈ دوبارہ لکھیں',
                    'नया पासवर्ड दोहराएँ',
                    'Password Dobara Likhein',
                    'Confirm New Password'
                  )}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#78716C] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••"
                    className="w-full min-h-[42px] ps-9 pe-11 rounded-xl bg-white border border-[#D8C9AA] text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass((p) => !p)}
                    aria-label={showConfirmPass ? 'Hide password' : 'Show password'}
                    className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg hover:bg-[#F2E9D6] text-[#57534E] flex items-center justify-center cursor-pointer"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {secError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800">
                  {secError}
                </div>
              )}
              {secNotice && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-900">
                  {secNotice}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="submit"
                  disabled={secBusy}
                  className="min-h-[42px] px-4 rounded-xl bg-[#064E3B] hover:bg-[#053D2E] disabled:opacity-60 text-white text-xs font-black cursor-pointer"
                >
                  {secBusy
                    ? t('محفوظ ہو رہا...', 'सेव हो रहा है...', 'Save ho raha hai...', 'Saving...')
                    : t('نیا پاس ورڈ محفوظ کریں', 'पासवर्ड सेव करें', 'Save Credentials', 'Save Credentials')}
                </button>

                <button
                  type="button"
                  disabled={secBusy}
                  onClick={() => void handleResetDefault()}
                  className="min-h-[42px] px-3.5 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#92400E] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Default</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
