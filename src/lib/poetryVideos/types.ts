export type VideoPoetryCategoryId =
  | 'hamd'
  | 'naat'
  | 'taubah'
  | 'sabr'
  | 'dard'
  | 'akhlaq'
  | 'hosla';

export type VideoPoetryAspectRatio = '9:16' | '16:9';

export interface VideoPoetryCategoryMeta {
  id: VideoPoetryCategoryId;
  ur: string;
  hi: string;
  en: string;
}

export const VIDEO_POETRY_CATEGORIES: VideoPoetryCategoryMeta[] = [
  { id: 'hamd', ur: 'حمد و مناجات', hi: 'हम्द व मुनाजात', en: 'Hamd & Munajat' },
  { id: 'naat', ur: 'نعتِ رسولِ مقبول ﷺ', hi: 'नात-ए-रसूल ﷺ', en: 'Naat Sharif ﷺ' },
  { id: 'taubah', ur: 'توبہ و مغفرت', hi: 'तौबा व मग़्फ़िरत', en: 'Repentance & Mercy' },
  { id: 'sabr', ur: 'صبر و یقین', hi: 'सब्र व यक़ीन', en: 'Patience & Trust' },
  { id: 'dard', ur: 'دردِ دل و یادِ الٰہی', hi: 'दर्द-ए-दिल व याद-ए-इलाही', en: 'Soulful Remembrance' },
  { id: 'akhlaq', ur: 'اخلاق و آخرت', hi: 'अख़लाक़ व आख़िरत', en: 'Character & Hereafter' },
  { id: 'hosla', ur: 'حوصلہ و انسانیت', hi: 'हौसला व इंसानियत', en: 'Courage & Humanity' },
];

export interface ExclusiveVideoPoem {
  id: string;
  category: VideoPoetryCategoryId;
  titleUr: string;
  titleHi: string;
  titleEn: string;
  penNameUr: string;
  penNameHi: string;
  penNameEn: string;
  /** 4 to 5 distinct couplet stanzas (8–10 original Urdu lines total) */
  stanzas: Array<[string, string]>;
}
