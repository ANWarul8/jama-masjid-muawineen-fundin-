import { collection, doc, writeBatch, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { MosqueSettings, Muawin, Transaction } from '../types';

export const initialMosqueSettings: MosqueSettings = {
  mosqueNameUrdu: 'جامع مسجد',
  mosqueNameHindi: 'जामा मस्जिद',
  mosqueNameEnglish: 'Jama Masjid',
  jamaMasjidTitleUrdu: 'جامع مسجد',
  jamaMasjidTitleHindi: 'जामा मस्जिद',
  jamaMasjidTitleEnglish: 'Jama Masjid',
  muawineenTitleUrdu: 'معاونین فنڈنگ',
  muawineenTitleHindi: 'मुआविनीन फंडिंग',
  muawineenTitleEnglish: 'Muawineen Funding',
  madrasaTitleUrdu: 'مدرسہ نظامیہ اسعد العلوم ڈہرپور',
  madrasaTitleHindi: 'मदरसा निज़ामिया असअदुल उलूम डहरपुर',
  madrasaTitleEnglish: 'Madrasa Nizamia Asad-ul-Uloom Daharpur',
  address: '',
  phone: '',
  defaultCurrency: 'INR',
  treasurerName: 'خزانچی / Treasurer',
  presidentName: 'صدر / President',
  // Jama Masjid payment defaults
  jamaMasjidUpiId: '',
  jamaMasjidUpiPayeeName: 'Jama Masjid Fund',
  jamaMasjidQrCodeMode: 'default',
  jamaMasjidCustomQrImageUrl: '',
  // Muawineen payment defaults
  muawineenUpiId: '',
  muawineenUpiPayeeName: 'Muawineen Fund',
  muawineenQrCodeMode: 'default',
  muawineenCustomQrImageUrl: '',
  // Madrasa payment defaults
  madrasaUpiId: '',
  madrasaUpiPayeeName: 'Madrasa Nizamia Asad-ul-Uloom',
  madrasaQrCodeMode: 'default',
  madrasaCustomQrImageUrl: '',
  // Shopping Store defaults
  shopOrderEmail: 'jamamasjiddaharpur@gmail.com',
  shopUpiId: '',
  shopUpiPayeeName: 'Jama Masjid Store',
  shopQrCodeMode: 'default',
  shopCustomQrImageUrl: '',
  showQrOnJamaMasjid: true,
  showQrOnMuawineen: true,
  showQrOnMadrasa: true,
  showQrOnReceipts: true,
  updatedAt: new Date().toISOString()
};

// Clean default: No pre-filled or automatic sample muawineen
export const sampleMuawineen: Omit<Muawin, 'id'>[] = [];

export async function seedSampleData() {
  try {
    const batch = writeBatch(db);
    const settingsRef = doc(db, 'mosque_settings', 'general');
    batch.set(settingsRef, initialMosqueSettings, { merge: true });
    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "mosque_settings/general");
    return false;
  }
}

/**
 * Clean up all existing demo/sample transactions and restore clean state
 */
export async function clearAllSampleData() {
  try {
    const txSnapshot = await getDocs(collection(db, 'transactions'));
    const batch = writeBatch(db);
    txSnapshot.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });
    await batch.commit();
    return true;
  } catch (error) {
    console.warn('Could not clear sample transactions:', error);
    return false;
  }
}
