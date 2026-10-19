import React, { useState, useEffect } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Currency, MosqueSettings } from '../types';
import { 
  Settings as SettingsIcon, 
  Building2, 
  Save, 
  RefreshCw, 
  Cloud, 
  Sparkles, 
  Download, 
  Check, 
  ShieldCheck,
  Database
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    currency, 
    setCurrency, 
    syncStatus, 
    lastSyncTime, 
    muawineen, 
    transactions, 
    loadSeedData, 
    t, 
    isAdmin 
  } = useMosque();

  const [formData, setFormData] = useState<MosqueSettings>(settings);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [seeding, setSeeding] = useState<boolean>(false);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      await updateSettings(formData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    if (window.confirm('کیا آپ واقعی نمونہ ڈیٹا داخل کرنا چاہتے ہیں؟ اس سے نئی تفصیلات شامل ہو جائیں گی۔')) {
      setSeeding(true);
      await loadSeedData();
      setSeeding(false);
    }
  };

  const handleDownloadBackup = () => {
    const backupData = {
      settings,
      muawineen,
      transactions,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Mosque_Fund_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-100 text-emerald-800 rounded-2xl">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {t('navSettings')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              مسجد کا نام، پتہ، خزانچی کے نام اور کلاؤڈ سنکرونائزیشن کی ترتیبات
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Mosque Profile Form (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-700" />
            مسجد کا پروفائل / Mosque Profile
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {saveSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                ترتیبات کامیابی سے کلاؤڈ پر محفوظ ہو گئیں! / Settings saved successfully!
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Urdu Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  مسجد کا نام (اردو) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.mosqueNameUrdu || ''}
                  onChange={(e) => setFormData({ ...formData, mosqueNameUrdu: e.target.value })}
                  placeholder="جامع مسجد نور الہدیٰ"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-urdu"
                />
              </div>

              {/* Hindi Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  मस्जिद का नाम (हिन्दी) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.mosqueNameHindi || ''}
                  onChange={(e) => setFormData({ ...formData, mosqueNameHindi: e.target.value })}
                  placeholder="जामा मस्जिद नूरुल हुदा"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-hindi"
                />
              </div>

              {/* English Name */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mosque Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.mosqueNameEnglish || ''}
                  onChange={(e) => setFormData({ ...formData, mosqueNameEnglish: e.target.value })}
                  placeholder="Jamia Masjid Noor-ul-Huda"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Address */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('address')}
                </label>
                <input
                  type="text"
                  value={formData.address || ''}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Main Bazaar, Mohalla Madina, Ward 4"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('phone')}
                </label>
                <input
                  type="text"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Default Currency */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  بنیادی کرنسی / Default Currency
                </label>
                <select
                  value={formData.defaultCurrency || 'INR'}
                  onChange={(e) => {
                    const c = e.target.value as Currency;
                    setFormData({ ...formData, defaultCurrency: c });
                    setCurrency(c);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="INR">₹ INR (Indian Rupee)</option>
                  <option value="PKR">₨ PKR (Pakistani Rupee)</option>
                  <option value="USD">$ USD (US Dollar)</option>
                  <option value="SAR">SAR (Saudi Riyal)</option>
                  <option value="AED">AED (UAE Dirham)</option>
                  <option value="BDT">৳ BDT (Bangladeshi Taka)</option>
                </select>
              </div>

              {/* Treasurer Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  خزانچی کا نام / Treasurer Name
                </label>
                <input
                  type="text"
                  value={formData.treasurerName || ''}
                  onChange={(e) => setFormData({ ...formData, treasurerName: e.target.value })}
                  placeholder="حاجی عبد الرشید (Haji Abdul Rasheed)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* President Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  صدر یا متولی کا نام / President Name
                </label>
                <input
                  type="text"
                  value={formData.presidentName || ''}
                  onChange={(e) => setFormData({ ...formData, presidentName: e.target.value })}
                  placeholder="مولانا محمد قاسم (Maulana Qasim)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

            </div>

            {isAdmin && (
              <div className="pt-4 border-t border-slate-100 text-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer inline-flex"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'محفوظ ہو رہا ہے...' : t('save')}</span>
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Cloud Status & Tools (1 col) */}
        <div className="space-y-4">
          
          {/* Cloud Synchronization Diagnostic Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Cloud className="w-4 h-4 text-emerald-700" />
              کلاؤڈ سنک حیثیت / Live Cloud Sync
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                <span className="text-slate-600">حیثیت / Status:</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                  {t('cloudLive')}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                <span className="text-slate-600">{t('navMuawineen')}:</span>
                <span className="font-mono font-bold text-slate-900">{muawineen.length}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                <span className="text-slate-600">کل لین دین / Transactions:</span>
                <span className="font-mono font-bold text-slate-900">{transactions.length}</span>
              </div>

              {lastSyncTime && (
                <div className="text-[11px] text-slate-500 text-center pt-1">
                  آخری ہم آہنگی: {lastSyncTime.toLocaleTimeString()}
                </div>
              )}
            </div>
          </div>

          {/* Database Tools & Sample Data */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-700" />
              ڈیٹا مینجمنٹ / Data Management
            </h3>

            <button
              onClick={handleDownloadBackup}
              className="w-full py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>بیک اپ ڈاؤن لوڈ / Backup JSON</span>
            </button>

            {isAdmin && (
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="w-full py-2.5 px-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>{seeding ? 'شامل ہو رہا ہے...' : t('loadDemoData')}</span>
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
