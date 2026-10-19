import { Language, FundBucket, PaymentMode, TransactionType, PledgeInterval } from '../types';

export const translations = {
  ur: {
    // App Brand & Navigation
    appTitle: 'مسجد و معاونین فنڈ مینجر',
    appSubtitle: 'آمدنی، اخراجات اور معاونین فنڈنگ کا لائیو کلاؤڈ نظام',
    navDashboard: 'ڈیش بورڈ',
    navMuawineen: 'معاونین فنڈنگ',
    navIncome: 'آمدنی (رسیدات)',
    navExpenses: 'اخراجات (واؤچر)',
    navMatrix: 'ماہانہ وصولی شیٹ',
    navReports: 'مالیاتی رپورٹ',
    navSettings: 'مسجد ترتیبات',

    // Cloud & Status
    cloudLive: 'کلاؤڈ آن لائن',
    cloudSyncing: 'ڈیٹا منتقل ہو رہا ہے...',
    cloudOffline: 'آف لائن موڈ',
    allUsersSynced: 'تمام صارفین کیلئے کلاؤڈ ہم آہنگ',
    lastSync: 'آخری ہم آہنگی',
    records: 'ریکارڈز',

    // Stats
    totalBalance: 'موجودہ خالص فنڈ (میزان)',
    totalIncome: 'کل مجموعی آمدنی',
    totalExpenses: 'کل مجموعی اخراجات',
    muawineenTarget: 'معاونین کا ماہانہ ہدف',
    collectedThisMonth: 'اس ماہ کی وصولی',
    collectionRate: 'وصولی کا تناسب',
    activeMuawineen: 'فعال معاونین',
    pendingMuawineen: 'باقی ماندہ معاونین',

    // Fund Buckets
    bucket_general: 'عام مسجد فنڈ',
    bucket_construction: 'تعمیراتی و توسیعی فنڈ',
    bucket_zakat_sadaqah: 'زکوٰۃ و صدقات فنڈ',
    bucket_welfare: 'رفاہی و امدادی فنڈ',
    bucket_ramadan_eid: 'رمضان و عید فنڈ',
    bucket_utilities: 'بجلی و یوٹیلیٹی فنڈ',

    // Payment Modes
    mode_cash: 'نقد (کیش)',
    mode_upi_online: 'یو پی آئی / آن لائن',
    mode_bank_transfer: 'بینک ٹرانسفر',
    mode_cheque: 'چیک',

    // Intervals
    interval_monthly: 'ماہانہ',
    interval_quarterly: 'سہ ماہی',
    interval_yearly: 'سالانہ',
    interval_onetime: 'ایک بار',

    // Categories - Income
    cat_muawin_pledge: 'معاونین کا ماہانہ تعاون',
    cat_jumuah_box: 'جمعہ چندہ بکس',
    cat_direct_donation: 'عام عطیہ و نذرانہ',
    cat_zakat: 'زکوٰۃ فنڈ',
    cat_sadaqah: 'نفلی صدقات',
    cat_construction_donation: 'تعمیراتی چندہ',
    cat_ramadan_taraweeh: 'رمضان و تراویح چندہ',
    cat_water_cooler: 'کولر و صفائی تعاون',
    cat_other_income: 'دیگر آمدنی',

    // Categories - Expense
    cat_imam_honorarium: 'امام صاحب کا مشاہرہ',
    cat_muezzin_honorarium: 'مؤذن صاحب کا مشاہرہ',
    cat_electricity_bill: 'بجلی کا بل',
    cat_water_plumbing: 'پانی، موٹر و پلمبنگ',
    cat_cleaning_supplies: 'صفائی ستھرائی و سامان',
    cat_sound_electronics: 'ساؤنڈ سسٹم، مائیک و پنکھے',
    cat_building_repairs: 'عمارت و رنگ و روغن',
    cat_carpets_mats: 'صفیں اور قالین',
    cat_ramadan_iftar: 'افطار و سحری انتظامات',
    cat_generator_fuel: 'جنریٹر و ڈیزل',
    cat_misc_expense: 'متفرق اخراجات',

    // Actions & Buttons
    addNewMuawin: 'نیا معاون درج کریں',
    recordIncome: 'آمدنی درج کریں',
    recordExpense: 'خرچ درج کریں',
    quickCollect: 'فوری وصولی',
    sendWhatsAppReminder: 'واٹس ایپ یاد دہانی',
    sendWhatsAppReceipt: 'واٹس ایپ رسید',
    printReceipt: 'رسید پرنٹ کریں',
    printVoucher: 'واؤچر پرنٹ کریں',
    edit: 'ترمیم',
    delete: 'حذف کریں',
    save: 'محفوظ کریں',
    cancel: 'منسوخ',
    search: 'تلاش کریں...',
    filter: 'فلٹر',
    all: 'سب',
    status: 'حیثیت',
    active: 'فعال',
    inactive: 'غیر فعال',
    paid: 'ادا شدہ',
    unpaid: 'باقی (غیر ادا شدہ)',
    exportCSV: 'ایکسل / CSV ڈاؤن لوڈ',
    loadDemoData: 'مسجد کا نمونہ ڈیٹا داخل کریں',
    confirmDelete: 'کیا آپ واقعی اس ریکارڈ کو حذف کرنا چاہتے ہیں؟',

    // Form Labels
    serialNo: 'رجسٹریشن نمبر',
    name: 'نام',
    phone: 'موبائل / واٹس ایپ نمبر',
    address: 'محلہ / پتہ',
    monthlyPledge: 'ماہانہ مقررہ رقم',
    amount: 'رقم',
    date: 'تاریخ',
    selectMonth: 'مہینہ منتخب کریں',
    monthCovered: 'کس مہینے کا چندہ ہے',
    category: 'مد / زمرہ',
    fundBucket: 'فنڈ کا کھاتہ',
    paymentMode: 'ادائیگی کا ذریعہ',
    receiptNo: 'رسید نمبر',
    voucherNo: 'واؤچر نمبر',
    donorName: 'عطیہ دہندہ کا نام',
    payeeName: 'وصول کنندہ / دکاندار کا نام',
    notes: 'تفصیل / نوٹ',
    recordedBy: 'اندراج کنندہ (خزانچی)',

    // Receipt Text
    bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    receiptTitle: 'رسید برائے مسجد فنڈ',
    voucherTitle: 'ادائیگی واؤچر برائے مسجد',
    receivedWithThanks: 'مبلغ رقم شکریہ کے ساتھ موصول ہوئی:',
    paidToVendor: 'مبلغ رقم ذیل کی مد میں ادا کی گئی:',
    authorizedSign: 'دستخط خزانچی / متولی',
    jazakallah: 'جَزَاكُمُ اللَّهُ خَيْرًا (اللہ تعالیٰ آپ کو جزائے خیر عطا فرمائے)',

    // Auth & Roles
    signedInAs: 'لاگ ان بطور',
    googleSignIn: 'گوگل سے لاگ ان',
    signOut: 'لاگ آؤٹ',
    treasurerRole: 'خزانچی (مکمل اختیارات)',
    viewerRole: 'ناظر (شفافیت موڈ)',
    toggleRole: 'اختیارات تبدیل کریں',

    // Reminder Messages
    whatsappReminderTemplate: (name: string, mosque: string, month: string, amount: number, currency: string) =>
      `السلام علیکم ورحمۃ اللہ وبرکاتہ محترم ${name} صاحب!%0A%0Aامید ہے آپ بخیر ہوں گے۔ یہ ${mosque} کے معاونین فنڈ کے حوالے سے ایک مؤدبانہ یاد دہانی ہے۔%0A%0Aمہینہ: ${month}%0Aآپ کا ماہانہ تعاون: ${currency} ${amount}%0A%0Aبراہ کرم اپنا ماہانہ چندہ مسجد کے خزانچی کے پاس جمع کروا کر رسید حاصل فرما لیں۔ اللہ تعالیٰ آپ کے مال اور جان میں برکت عطا فرمائے۔ آمین۔`,
    
    whatsappReceiptTemplate: (receiptNo: string, name: string, mosque: string, month: string, amount: number, currency: string) =>
      `السلام علیکم ورحمۃ اللہ وبرکاتہ محترم ${name} صاحب!%0A%0A${mosque} کی جانب سے آپ کے تعاون کی رسید موصولی:%0A%0Aرسید نمبر: ${receiptNo}%0Aمہینہ: ${month}%0Aرقم: ${currency} ${amount}%0A%0Aجَزَاكُمُ اللَّهُ خَيْرًا! اللہ تعالیٰ آپ کا یہ صدقہ و تعاون قبول فرمائے۔ آمین۔`
  },

  hi: {
    // App Brand & Navigation
    appTitle: 'मस्जिद व मुआविनीन फ़ंड ट्रैकर',
    appSubtitle: 'आय, व्यय एवं मुआविनीन फ़ंडिंग का लाइव क्लाउड प्रबंधन',
    navDashboard: 'डैशबोर्ड',
    navMuawineen: 'मुआविनीन फ़ंडिंग',
    navIncome: 'आय (रसीदें)',
    navExpenses: 'व्यय (वाउचर)',
    navMatrix: 'मासिक वसूली शीट',
    navReports: 'वित्तीय रिपोर्ट',
    navSettings: 'मस्जिद सेटिंग्स',

    // Cloud & Status
    cloudLive: 'क्लाउड ऑनलाइन',
    cloudSyncing: 'डेटा सिंक हो रहा है...',
    cloudOffline: 'ऑफलाइन मोड',
    allUsersSynced: 'सभी उपयोगकर्ताओं के लिए रीयल-टाइम सिंक',
    lastSync: 'अंतिम सिंक',
    records: 'रिकॉर्ड्स',

    // Stats
    totalBalance: 'वर्तमान कुल शेष राशि (बैलेंस)',
    totalIncome: 'कुल जमा आय',
    totalExpenses: 'कुल ख़र्च (व्यय)',
    muawineenTarget: 'मुआविनीन मासिक लक्ष्य',
    collectedThisMonth: 'इस माह की कुल वसूली',
    collectionRate: 'वसूली प्रतिशत',
    activeMuawineen: 'सक्रिय मुआविनीन',
    pendingMuawineen: 'शेष मुआविनीन',

    // Fund Buckets
    bucket_general: 'सामान्य मस्जिद फ़ंड',
    bucket_construction: 'निर्माण एवं विस्तार फ़ंड',
    bucket_zakat_sadaqah: 'ज़कात व सदक़ा फ़ंड',
    bucket_welfare: 'कल्याणकारी व इमदादी फ़ंड',
    bucket_ramadan_eid: 'रमज़ान व ईद फ़ंड',
    bucket_utilities: 'बिजली व रखरखाव फ़ंड',

    // Payment Modes
    mode_cash: 'नकद (कैश)',
    mode_upi_online: 'यूपीआई / ऑनलाइन',
    mode_bank_transfer: 'बैंक ट्रांसफर',
    mode_cheque: 'चेक',

    // Intervals
    interval_monthly: 'मासिक',
    interval_quarterly: 'त्रैमासिक',
    interval_yearly: 'वार्षिक',
    interval_onetime: 'एकमुश्त',

    // Categories - Income
    cat_muawin_pledge: 'मुआविनीन मासिक सहयोग',
    cat_jumuah_box: 'जुमा चंदा बॉक्स',
    cat_direct_donation: 'आम दान व चंदा',
    cat_zakat: 'ज़कात फ़ंड',
    cat_sadaqah: 'सदक़ा',
    cat_construction_donation: 'निर्माण चंदा',
    cat_ramadan_taraweeh: 'रमज़ान व तरावीह चंदा',
    cat_water_cooler: 'कूलर व सफ़ाई सहयोग',
    cat_other_income: 'अन्य आय',

    // Categories - Expense
    cat_imam_honorarium: 'इमाम साहब का मानदेय',
    cat_muezzin_honorarium: 'मोअज़्ज़िन साहब का मानदेय',
    cat_electricity_bill: 'बिजली बिल',
    cat_water_plumbing: 'पानी, मोटर व प्लंबिंग',
    cat_cleaning_supplies: 'सफ़ाई सामान व धुलाई',
    cat_sound_electronics: 'साउंड सिस्टम व पंखे',
    cat_building_repairs: 'मरम्मत व रंग-रोगन',
    cat_carpets_mats: 'सफ़ें व कालीन',
    cat_ramadan_iftar: 'इफ़्तार व सहरी इंतज़ाम',
    cat_generator_fuel: 'जनरेटर व डीज़ल',
    cat_misc_expense: 'विविध ख़र्च',

    // Actions & Buttons
    addNewMuawin: 'नया मुआविन जोड़ें',
    recordIncome: 'आय दर्ज करें',
    recordExpense: 'व्यय दर्ज करें',
    quickCollect: 'त्वरित वसूली',
    sendWhatsAppReminder: 'व्हाट्सएप याददिहानी',
    sendWhatsAppReceipt: 'व्हाट्सएप रसीद',
    printReceipt: 'रसीद प्रिंट करें',
    printVoucher: 'वाउचर प्रिंट करें',
    edit: 'संपादित करें',
    delete: 'हटाएं',
    save: 'सुरक्षित करें',
    cancel: 'रद्द करें',
    search: 'खोजें...',
    filter: 'फ़िल्टर',
    all: 'सभी',
    status: 'स्थिति',
    active: 'सक्रिय',
    inactive: 'निष्क्रिय',
    paid: 'जमा हो गया',
    unpaid: 'बाक़ी (अदत्त)',
    exportCSV: 'एक्सेल / CSV डाउनलोड',
    loadDemoData: 'मस्जिद का डेमो डेटा लोड करें',
    confirmDelete: 'क्या आप वाकई इस रिकॉर्ड को हटाना चाहते हैं?',

    // Form Labels
    serialNo: 'पंजीकरण संख्या',
    name: 'नाम',
    phone: 'मोबाइल / व्हाट्सएप',
    address: 'मोहल्ला / पता',
    monthlyPledge: 'मासिक तयशुदा सहयोग राशि',
    amount: 'राशि',
    date: 'दिनांक',
    selectMonth: 'माह चुनें',
    monthCovered: 'किस माह का चंदा',
    category: 'मद / श्रेणी',
    fundBucket: 'फ़ंड खाता',
    paymentMode: 'भुगतान माध्यम',
    receiptNo: 'रसीद संख्या',
    voucherNo: 'वाउचर संख्या',
    donorName: 'दाता / सहयोगी का नाम',
    payeeName: 'प्राप्तकर्ता / विक्रेता का नाम',
    notes: 'विवरण / नोट',
    recordedBy: 'दर्जकर्ता (ख़ज़ांची)',

    // Receipt Text
    bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ (अल्लाह के नाम से जो बड़ा मेहरबान है)',
    receiptTitle: 'मस्जिद फ़ंड पावती रसीद',
    voucherTitle: 'मस्जिद भुगतान वाउचर',
    receivedWithThanks: 'धन्यवाद सहित राशि प्राप्त हुई:',
    paidToVendor: 'उपरोक्त मद में भुगतान किया गया:',
    authorizedSign: 'हस्ताक्षर ख़ज़ांची / मुतवल्ली',
    jazakallah: 'जज़ाकल्लाहु ख़ैरन (अल्लाह आपको उत्तम प्रतिफल दे)',

    // Auth & Roles
    signedInAs: 'लॉग इन बतौर',
    googleSignIn: 'गूगल से लॉग इन',
    signOut: 'लॉग आउट',
    treasurerRole: 'ख़ज़ांची (पूर्ण नियंत्रण)',
    viewerRole: 'दर्शक (पारदर्शिता मोड)',
    toggleRole: 'भूमिका बदलें',

    // Reminder Messages
    whatsappReminderTemplate: (name: string, mosque: string, month: string, amount: number, currency: string) =>
      `अस्सलाम अलैकुम व रहमतुल्लाह व बरकातुहू आदरणीय ${name} जी!%0A%0Aयह ${mosque} के मुआविनीन फ़ंड के संबंध में एक विनम्र स्मरण पत्र है।%0A%0Aमाह: ${month}%0Aआपका मासिक सहयोग: ${currency} ${amount}%0A%0Aकृपया अपना मासिक चंदा मस्जिद के ख़ज़ांची के पास जमा कराकर रसीद प्राप्त कर लें। अल्लाह आपके माल और जान में बरकत अता फरमाए। आमीन।`,
    
    whatsappReceiptTemplate: (receiptNo: string, name: string, mosque: string, month: string, amount: number, currency: string) =>
      `अस्सलाम अलैकुम व रहमतुल्लाह व बरकातुहू आदरणीय ${name} जी!%0A%0A${mosque} की ओर से आपके सहयोग की प्राप्ति रसीद:%0A%0Aरसीद संख्या: ${receiptNo}%0Aमाह: ${month}%0Aराशि: ${currency} ${amount}%0A%0Aजज़ाकल्लाहु ख़ैरन! अल्लाह आपका यह सहयोग स्वीकार फरमाए। आमीन।`
  },

  en: {
    // App Brand & Navigation
    appTitle: 'Masjid & Muawineen Fund Tracker',
    appSubtitle: 'Live Cloud Income, Expense & Muawineen Funding Management',
    navDashboard: 'Dashboard',
    navMuawineen: 'Muawineen Patrons',
    navIncome: 'Income & Receipts',
    navExpenses: 'Expenses & Vouchers',
    navMatrix: 'Monthly Collection Matrix',
    navReports: 'Financial Reports',
    navSettings: 'Mosque Settings',

    // Cloud & Status
    cloudLive: 'Cloud Online',
    cloudSyncing: 'Syncing Cloud Data...',
    cloudOffline: 'Offline Mode',
    allUsersSynced: 'Live Cloud Sync For All Users',
    lastSync: 'Last Sync',
    records: 'Records',

    // Stats
    totalBalance: 'Net Available Fund Balance',
    totalIncome: 'Total Collected Income',
    totalExpenses: 'Total Disbursed Expenses',
    muawineenTarget: 'Muawineen Monthly Pledge Target',
    collectedThisMonth: 'Collected This Month',
    collectionRate: 'Collection Rate',
    activeMuawineen: 'Active Muawineen',
    pendingMuawineen: 'Pending Contributors',

    // Fund Buckets
    bucket_general: 'General Mosque Fund',
    bucket_construction: 'Construction & Expansion Fund',
    bucket_zakat_sadaqah: 'Zakat & Sadaqah Fund',
    bucket_welfare: 'Community Welfare Fund',
    bucket_ramadan_eid: 'Ramadan & Eid Fund',
    bucket_utilities: 'Electricity & Utilities Fund',

    // Payment Modes
    mode_cash: 'Cash',
    mode_upi_online: 'UPI / Online Transfer',
    mode_bank_transfer: 'Bank Transfer',
    mode_cheque: 'Cheque',

    // Intervals
    interval_monthly: 'Monthly',
    interval_quarterly: 'Quarterly',
    interval_yearly: 'Yearly',
    interval_onetime: 'One-time',

    // Categories - Income
    cat_muawin_pledge: 'Muawineen Monthly Pledge',
    cat_jumuah_box: 'Friday Jumuah Chanda Box',
    cat_direct_donation: 'General Donations',
    cat_zakat: 'Zakat Fund',
    cat_sadaqah: 'Sadaqah (Charity)',
    cat_construction_donation: 'Construction Donations',
    cat_ramadan_taraweeh: 'Ramadan & Taraweeh Chanda',
    cat_water_cooler: 'Water & Maintenance Help',
    cat_other_income: 'Other Income',

    // Categories - Expense
    cat_imam_honorarium: 'Imam Monthly Honorarium',
    cat_muezzin_honorarium: 'Muezzin Monthly Honorarium',
    cat_electricity_bill: 'Electricity Bill',
    cat_water_plumbing: 'Water, Pump & Plumbing',
    cat_cleaning_supplies: 'Cleaning Supplies & Hygiene',
    cat_sound_electronics: 'Sound System & Electricals',
    cat_building_repairs: 'Building Maintenance & Paint',
    cat_carpets_mats: 'Carpets & Prayer Mats',
    cat_ramadan_iftar: 'Iftar & Ramadan Logistics',
    cat_generator_fuel: 'Generator & Fuel',
    cat_misc_expense: 'Miscellaneous Expenses',

    // Actions & Buttons
    addNewMuawin: 'Register New Muawin',
    recordIncome: 'Record Income',
    recordExpense: 'Record Expense',
    quickCollect: 'Quick Collect Pledge',
    sendWhatsAppReminder: 'WhatsApp Reminder',
    sendWhatsAppReceipt: 'WhatsApp Receipt',
    printReceipt: 'Print Receipt',
    printVoucher: 'Print Voucher',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save Record',
    cancel: 'Cancel',
    search: 'Search by name, receipt, or phone...',
    filter: 'Filter',
    all: 'All',
    status: 'Status',
    active: 'Active',
    inactive: 'Inactive',
    paid: 'Paid',
    unpaid: 'Unpaid / Pending',
    exportCSV: 'Export to Excel / CSV',
    loadDemoData: 'Load Sample Mosque Data',
    confirmDelete: 'Are you sure you want to delete this record?',

    // Form Labels
    serialNo: 'Reg Serial Number',
    name: 'Full Name',
    phone: 'Phone / WhatsApp',
    address: 'Mohalla / Address',
    monthlyPledge: 'Committed Monthly Pledge',
    amount: 'Amount',
    date: 'Date',
    selectMonth: 'Select Month',
    monthCovered: 'Month Covered',
    category: 'Category / Head',
    fundBucket: 'Fund Account Bucket',
    paymentMode: 'Payment Method',
    receiptNo: 'Receipt Number',
    voucherNo: 'Voucher Number',
    donorName: 'Donor / Contributor Name',
    payeeName: 'Payee / Vendor Name',
    notes: 'Description / Remarks',
    recordedBy: 'Recorded By (Treasurer)',

    // Receipt Text
    bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ (In the name of Allah, the Most Gracious, the Most Merciful)',
    receiptTitle: 'Official Mosque Fund Receipt',
    voucherTitle: 'Official Mosque Payment Voucher',
    receivedWithThanks: 'Received with sincere gratitude the sum of:',
    paidToVendor: 'Disbursed for the purpose of:',
    authorizedSign: 'Authorized Signatory / Treasurer',
    jazakallah: 'Jazakallahu Khairan (May Allah reward you with goodness)',

    // Auth & Roles
    signedInAs: 'Signed in as',
    googleSignIn: 'Sign in with Google',
    signOut: 'Sign Out',
    treasurerRole: 'Treasurer (Full Admin Access)',
    viewerRole: 'Congregant (Transparent Audit View)',
    toggleRole: 'Switch Role Mode',

    // Reminder Messages
    whatsappReminderTemplate: (name: string, mosque: string, month: string, amount: number, currency: string) =>
      `Assalamu Alaikum Wa Rahmatullah Wa Barakatuh Respected ${name}!%0A%0AThis is a gentle reminder regarding the Muawineen fund for ${mosque}.%0A%0AMonth: ${month}%0AYour Monthly Pledge: ${currency} ${amount}%0A%0APlease deposit your monthly contribution with the mosque treasurer to collect your receipt. May Allah bless your wealth and health. Ameen.`,
    
    whatsappReceiptTemplate: (receiptNo: string, name: string, mosque: string, month: string, amount: number, currency: string) =>
      `Assalamu Alaikum Wa Rahmatullah Wa Barakatuh Respected ${name}!%0A%0AReceipt for your contribution to ${mosque}:%0A%0AReceipt No: ${receiptNo}%0AMonth: ${month}%0AAmount: ${currency} ${amount}%0A%0AJazakallahu Khairan! May Allah accept this from you. Ameen.`
  }
};

export const currencySymbols: Record<string, string> = {
  INR: '₹',
  PKR: '₨',
  USD: '$',
  SAR: 'SAR',
  AED: 'AED',
  BDT: '৳'
};
