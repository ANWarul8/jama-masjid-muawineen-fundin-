import React, { useState, useEffect } from 'react';
import { Muawin, PledgeInterval, MuawinStatus } from '../types';
import { useMosque } from '../context/MosqueContext';
import { X, Check, UserPlus, HeartHandshake } from 'lucide-react';

interface MuawinModalProps {
  isOpen: boolean;
  onClose: () => void;
  muawinToEdit?: Muawin | null;
}

export const MuawinModal: React.FC<MuawinModalProps> = ({
  isOpen,
  onClose,
  muawinToEdit = null
}) => {
  const { muawineen, addMuawin, updateMuawin, t, currency } = useMosque();

  const [serialNo, setSerialNo] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [monthlyPledge, setMonthlyPledge] = useState<string>('');
  const [pledgeInterval, setPledgeInterval] = useState<PledgeInterval>('monthly');
  const [status, setStatus] = useState<MuawinStatus>('active');
  const [joinDate, setJoinDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (muawinToEdit) {
      setSerialNo(muawinToEdit.serialNo || '');
      setName(muawinToEdit.name);
      setPhone(muawinToEdit.phone || '');
      setAddress(muawinToEdit.address || '');
      setMonthlyPledge(String(muawinToEdit.monthlyPledge));
      setPledgeInterval(muawinToEdit.pledgeInterval || 'monthly');
      setStatus(muawinToEdit.status || 'active');
      setJoinDate(muawinToEdit.joinDate || new Date().toISOString().slice(0, 10));
      setNotes(muawinToEdit.notes || '');
    } else {
      // Suggest next serial number
      const nextNum = muawineen.length + 101;
      setSerialNo(`M-${nextNum}`);
      setName('');
      setPhone('');
      setAddress('');
      setMonthlyPledge('1000');
      setPledgeInterval('monthly');
      setStatus('active');
      setJoinDate(new Date().toISOString().slice(0, 10));
      setNotes('');
    }
    setError('');
  }, [isOpen, muawinToEdit, muawineen.length]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numPledge = parseFloat(monthlyPledge);
    if (!name.trim()) {
      setError('Please enter a name for the Muawin');
      return;
    }
    if (isNaN(numPledge) || numPledge <= 0) {
      setError('Please enter a valid pledge amount');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload: Omit<Muawin, 'id' | 'createdAt' | 'updatedAt'> = {
        serialNo: serialNo.trim(),
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        monthlyPledge: numPledge,
        pledgeInterval,
        status,
        joinDate,
        notes: notes.trim() ? notes.trim() : ''
      };

      if (muawinToEdit) {
        await updateMuawin(muawinToEdit.id, payload);
      } else {
        await addMuawin(payload);
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save Muawin');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-emerald-50/60">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-xs">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {muawinToEdit ? `${t('edit')} ${t('navMuawineen')}` : t('addNewMuawin')}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                {serialNo}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Serial No */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('serialNo')} *
              </label>
              <input
                type="text"
                required
                value={serialNo}
                onChange={(e) => setSerialNo(e.target.value)}
                placeholder="M-101"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('status')} *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MuawinStatus)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="active">{t('active')}</option>
                <option value="inactive">{t('inactive')}</option>
              </select>
            </div>

            {/* Full Name */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('name')} *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Haji Muhammad Aslam"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('phone')} (WhatsApp)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Monthly Pledge Amount */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('monthlyPledge')} ({currency}) *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={monthlyPledge}
                onChange={(e) => setMonthlyPledge(e.target.value)}
                placeholder="1000"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-emerald-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Frequency Interval */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ادائیگی کی میعاد / Frequency
              </label>
              <select
                value={pledgeInterval}
                onChange={(e) => setPledgeInterval(e.target.value as PledgeInterval)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="monthly">{t('interval_monthly')}</option>
                <option value="quarterly">{t('interval_quarterly')}</option>
                <option value="yearly">{t('interval_yearly')}</option>
                <option value="onetime">{t('interval_onetime')}</option>
              </select>
            </div>

            {/* Join Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('date')} شمولیت / Join Date
              </label>
              <input
                type="date"
                value={joinDate}
                onChange={(e) => setJoinDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('address')}
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Mohalla Madina, Near Masjid"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Notes */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('notes')}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Remarks, payment preferences..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl transition-colors cursor-pointer"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {submitting ? '...' : t('save')}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
