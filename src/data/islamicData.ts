export interface KalimaItem {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  arabic: string;
  transliteration: string;
  wordGuide: { arabic: string; phonetic: string; meaning: string }[];
  english: string;
  reflection: string;
  image?: string;
  imageCaption: string;
  visualVariant?: 'geometric-istighfar' | 'geometric-shield';
}

export interface ReciterInfo {
  id: string;
  name: string;
  origin: string;
  style: string;
  licenseNote: string;
  baseUrl: string;
  everyayahFolder: string;
  tajwidNote: string;
}

export interface HadithItem {
  id: string;
  category: 'Intentions & Faith' | 'Character & Mercy' | 'Prayer & Worship' | 'Knowledge' | 'Charity' | 'Patience';
  arabic: string;
  transliteration: string;
  english: string;
  narrator: string;
  source: string;
}

export interface TajwidRule {
  id: string;
  name: string;
  arabicName: string;
  letters: string;
  explanation: string;
  exampleSurah: number;
  exampleAyah: number;
  exampleArabic: string;
  exampleTranslit: string;
  exampleEnglish: string;
}

export interface SeerahMilestone {
  year: string;
  title: string;
  arabic: string;
  summary: string;
}

export interface HijriMonthInfo {
  number: number;
  name: string;
  arabic: string;
  significance: string;
}

export interface WuduStep {
  step: number;
  title: string;
  arabic?: string;
  transliteration?: string;
  instruction: string;
}

export interface SurahMeta {
  number: number;
  arabicName: string;
  englishName: string;
  englishTranslation: string;
  ayahCount: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface AsmaName {
  number: number;
  arabic: string;
  transliteration: string;
  meaning: string;
}

export interface DuaItem {
  id: string;
  title: string;
  occasion: string;
  arabic: string;
  transliteration: string;
  english: string;
  reference: string;
}

export interface CityLocation {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  tzOffset: number;
}

export const HERO_IMAGE = '/src/assets/images/hero_masjid_courtyard_1796889168571.jpg';
export const QURAN_MUSHAF_IMAGE = '/src/assets/images/quran_mushaf_rahle_1796889170506.jpg';

export const SIX_KALIMAS: KalimaItem[] = [
  {
    id: 1,
    slug: 'tayyibah',
    title: '01. Kalima Tayyibah',
    subtitle: 'The Word of Purity',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ',
    transliteration: 'La ilaha illAllahu Muhammadur-Rasulullah',
    wordGuide: [
      { arabic: 'لَا إِلَٰهَ', phonetic: 'La ilaha', meaning: 'There is no deity worthy of worship' },
      { arabic: 'إِلَّا اللَّهُ', phonetic: 'illAllahu', meaning: 'except Allah alone' },
      { arabic: 'مُحَمَّدٌ', phonetic: 'Muhammadun', meaning: 'Muhammad (peace be upon him)' },
      { arabic: 'رَسُولُ اللَّهِ', phonetic: 'Rasulullah', meaning: 'is the Messenger of Allah' },
    ],
    english: 'There is no deity worthy of worship except Allah, and Muhammad is the Messenger of Allah.',
    reflection:
      'The foundational testimony upon which the entire edifice of Islam rests. It liberates the human heart from servitude to creation and anchors devotion in the Creator alone.',
    image: '/src/assets/images/kalima_tayyibah_light_1796889169206.jpg',
    imageCaption: 'Fig. 2 — Morning sunlight passing through carved mashrabiya onto limestone marble',
  },
  {
    id: 2,
    slug: 'shahadah',
    title: '02. Kalima Shahadah',
    subtitle: 'The Word of Testimony',
    arabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    transliteration:
      'Ash-hadu an la ilaha illAllahu wahdahu la sharika lahu, wa ash-hadu anna Muhammadan abduhu wa rasuluh',
    wordGuide: [
      { arabic: 'أَشْهَدُ أَنْ', phonetic: 'Ash-hadu an', meaning: 'I bear witness that' },
      { arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', phonetic: 'la ilaha illAllahu', meaning: 'there is no god except Allah' },
      { arabic: 'وَحْدَهُ لَا شَرِيكَ لَهُ', phonetic: 'wahdahu la sharika lahu', meaning: 'He is Alone, having no partner' },
      { arabic: 'عَبْدُهُ وَرَسُولُهُ', phonetic: 'abduhu wa rasuluh', meaning: 'His servant and His Messenger' },
    ],
    english:
      'I bear witness that there is no deity worthy of worship except Allah alone, without any partner; and I bear witness that Muhammad is His servant and His Messenger.',
    reflection:
      'Spoken aloud with conviction, the Shahadah affirms both absolute monotheism and the prophetic dignity of Muhammad (peace be upon him) as servant and final messenger.',
    image: '/src/assets/images/kalima_shahadah_sanctuary_1796889169428.jpg',
    imageCaption: 'Fig. 3 — Illuminated sanctuary portico at twilight blue hour',
  },
  {
    id: 3,
    slug: 'tamjeed',
    title: '03. Kalima Tamjeed',
    subtitle: 'The Word of Glorification',
    arabic:
      'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    transliteration:
      'SubhanAllahi wal-hamdulillahi wa la ilaha illAllahu wallahu Akbar, wa la hawla wa la quwwata illa billahil-Aliyyil-Azim',
    wordGuide: [
      { arabic: 'سُبْحَانَ اللَّهِ', phonetic: 'SubhanAllah', meaning: 'Glory be to Allah' },
      { arabic: 'وَالْحَمْدُ لِلَّهِ', phonetic: 'wal-hamdulillah', meaning: 'and all praise belongs to Allah' },
      { arabic: 'وَاللَّهُ أَكْبَرُ', phonetic: 'wallahu Akbar', meaning: 'and Allah is the Greatest' },
      { arabic: 'الْعَلِيِّ الْعَظِيمِ', phonetic: 'al-Aliyyil-Azim', meaning: 'the Most High, the Supreme' },
    ],
    english:
      'Glory be to Allah, and all praise be to Allah; there is no deity worthy of worship except Allah, and Allah is the Greatest. There is no power and no strength except through Allah, the Most High, the Tremendous.',
    reflection:
      'Combines the four beloved utterances of remembrance (Tasbih, Tahmid, Tahlil, Takbir) with complete reliance upon divine strength.',
    image: '/src/assets/images/kalima_tamjeed_dome_1796889171141.jpg',
    imageCaption: 'Fig. 4 — Concentric arabesque dome geometry and suspended brass chandeliers',
  },
  {
    id: 4,
    slug: 'tawheed',
    title: '04. Kalima Tawheed',
    subtitle: 'The Word of Oneness',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ أَبَدًا أَبَدًا، ذُو الْجَلَالِ وَالْإِكْرَامِ، بِيَدِهِ الْخَيْرُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      'La ilaha illAllahu wahdahu la sharika lahu, lahul-mulku wa lahul-hamdu yuhyi wa yumitu wa huwa hayyun la yamutu abadan abada, dhul-jalali wal-ikram, biyadihil-khayru wa huwa ala kulli shay-in qadir',
    wordGuide: [
      { arabic: 'لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ', phonetic: 'lahul-mulku wa lahul-hamd', meaning: 'To Him belongs dominion and praise' },
      { arabic: 'يُحْيِي وَيُمِيتُ', phonetic: 'yuhyi wa yumit', meaning: 'He gives life and causes death' },
      { arabic: 'حَيٌّ لَا يَمُوتُ', phonetic: 'hayyun la yamut', meaning: 'Ever-Living who never dies' },
      { arabic: 'ذُو الْجَلَالِ وَالْإِكْرَامِ', phonetic: 'dhul-jalali wal-ikram', meaning: 'Possessor of Majesty and Honor' },
    ],
    english:
      'There is no deity except Allah alone, without partner. To Him belongs all sovereignty and all praise. He gives life and causes death, and He is Ever-Living and never dies. Possessor of Majesty and Honor, in His hand is all goodness, and He has power over all things.',
    reflection:
      'Contemplates the sovereignty of the Eternal Creator over life, cosmos, and time, reminding the believer that every blessing flows from His wisdom.',
    image: '/src/assets/images/kalima_tawheed_horizon_1796889171402.jpg',
    imageCaption: 'Fig. 5 — Crescent moon above tranquil desert dunes at dusk',
  },
  {
    id: 5,
    slug: 'istighfar',
    title: '05. Kalima Istighfar',
    subtitle: 'The Word of Penitence',
    arabic:
      'أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ أَذْنَبْتُهُ عَمَدًا أَوْ خَطَأً سِرًّا أَوْ عَلَانِيَةً وَأَتُوبُ إِلَيْهِ مِنَ الذَّنْبِ الَّذِي أَعْلَمُ وَمِنَ الذَّنْبِ الَّذِي لَا أَعْلَمُ إِنَّكَ أَنْتَ عَلَّامُ الْغُيُوبِ وَسَتَّارُ الْعُيُوبِ وَغَفَّارُ الذُّنُوبِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    transliteration:
      'Astaghfirullaha rabbi min kulli dhanbin adhnabtuhu amadan aw khata-an sirran aw alaniyatan wa atubu ilayhi minadh-dhanbil-ladhi alamu wa minadh-dhanbil-ladhi la alam, innaka anta Allamul-ghuyubi wa Sattarul-uyubi wa Ghaffarudh-dhunub, wa la hawla wa la quwwata illa billahil-Aliyyil-Azim',
    wordGuide: [
      { arabic: 'أَسْتَغْفِرُ اللَّهَ رَبِّي', phonetic: 'Astaghfirullaha rabbi', meaning: 'I seek forgiveness from Allah, my Lord' },
      { arabic: 'عَمَدًا أَوْ خَطَأً', phonetic: 'amadan aw khata-an', meaning: 'committed knowingly or unknowingly' },
      { arabic: 'عَلَّامُ الْغُيُوبِ', phonetic: 'Allamul-ghuyub', meaning: 'Knower of all unseen things' },
      { arabic: 'غَفَّارُ الذُّنُوبِ', phonetic: 'Ghaffarudh-dhunub', meaning: 'Forgiver of sins' },
    ],
    english:
      'I seek forgiveness from Allah, my Lord, for every sin I committed knowingly or unknowingly, secretly or openly, and I turn to Him in repentance from the sins I know and those I do not know. Surely You are the Knower of the Unseen, Concealer of faults, and Forgiver of sins.',
    reflection:
      'A gentle return to mercy. Sincere istighfar softens the heart, opens pathways of relief, and renews spiritual clarity.',
    visualVariant: 'geometric-istighfar',
    imageCaption: 'Plate VI — Eight-fold Khatam star illumination representing spiritual renewal',
  },
  {
    id: 6,
    slug: 'radd-e-kufr',
    title: '06. Kalima Radd-e-Kufr',
    subtitle: 'Seeking Refuge in Sincere Faith',
    arabic:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ أَنْ أُشْرِكَ بِكَ شَيْئًا وَأَنَا أَعْلَمُ بِهِ وَأَسْتَغْفِرُكَ لِمَا لَا أَعْلَمُ بِهِ تُبْتُ عَنْهُ وَتَبَرَّأْتُ مِنَ الْكُفْرِ وَالشِّرْكِ وَالْكِذْبِ وَالْغِيبَةِ وَالْبِدْعَةِ وَالنَّمِيمَةِ وَالْفَوَاحِشِ وَالْبُهْتَانِ وَالْمَعَاصِي كُلِّهَا وَأَسْلَمْتُ وَأَقُولُ لَا إِلَٰهَ إِلَّا اللَّهُ مُحَمَّدٌ رَسُولُ اللَّهِ',
    transliteration:
      'Allahumma inni audhu bika min an ushrika bika shay-an wa ana alamu bihi, wa astaghfiruka lima la alamu bihi, tubtu anhu wa tabarratu minal-kufri wash-shirki wal-kidhbi wal-ghibati wal-bidati wan-namimati wal-fawahishi wal-buhtani wal-maasi kulliha, wa aslamtu wa aqulu la ilaha illAllahu Muhammadur-Rasulullah',
    wordGuide: [
      { arabic: 'أَعُوذُ بِكَ', phonetic: 'audhu bika', meaning: 'I seek refuge in You' },
      { arabic: 'تُبْتُ عَنْهُ', phonetic: 'tubtu anhu', meaning: 'I have repented from it' },
      { arabic: 'وَالْغِيبَةِ وَالْكِذْبِ', phonetic: 'wal-ghibati wal-kidhb', meaning: 'from backbiting and falsehood' },
      { arabic: 'وَأَسْلَمْتُ', phonetic: 'wa aslamtu', meaning: 'and I submit in peace' },
    ],
    english:
      'O Allah, I seek refuge in You from associating anything with You knowingly, and I seek Your forgiveness for what I do unknowingly. I repent and dissociate from disbelief, idolatry, falsehood, backbiting, harmful innovation, slander, indecency, and all disobedience; I submit to You and declare there is no deity except Allah and Muhammad is the Messenger of Allah.',
    reflection:
      'An ethical pledge of moral integrity—guarding the tongue from falsehood and backbiting while reaffirming pure devotion.',
    visualVariant: 'geometric-shield',
    imageCaption: 'Plate VII — Twelve-fold sanctuary rosette symbolising moral steadfastness',
  },
];

export const QURAN_RECITERS: ReciterInfo[] = [
  {
    id: 'abdul_basit',
    name: "Sheikh Abdul Basit 'Abd us-Samad",
    origin: 'Egypt (1927–1988)',
    style: 'Classic Murattal · Hafs an Asim',
    licenseNote: 'Public Broadcast Heritage Archive',
    baseUrl: 'https://download.quranicaudio.com/quran/abdul_basit_murattal',
    everyayahFolder: 'Abdul_Basit_Murattal_192kbps',
    tajwidNote: 'Renowned for resonant breath control, balanced Madd elongations, and clear classical Egyptian articulation.',
  },
  {
    id: 'husary',
    name: 'Sheikh Mahmoud Khalil Al-Husary',
    origin: 'Egypt (1917–1980)',
    style: 'Exemplary Tajwid Murattal',
    licenseNote: 'Open Classical Tajwid Archive',
    baseUrl: 'https://download.quranicaudio.com/quran/mahmood_khaleel_al-husaree',
    everyayahFolder: 'Husary_128kbps',
    tajwidNote: 'Gold standard for students learning Tajwid, with deliberate pacing and crystal-clear Makharij al-Huruf.',
  },
  {
    id: 'minshawi',
    name: 'Sheikh Muhammad Siddiq Al-Minshawi',
    origin: 'Egypt (1920–1969)',
    style: 'Contemplative Murattal',
    licenseNote: 'Open Heritage Audio Archive',
    baseUrl: 'https://download.quranicaudio.com/quran/minshawi_murattal',
    everyayahFolder: 'Minshawy_Murattal_128kbps',
    tajwidNote: 'Deeply spiritual cadence with gentle nasal Ghunnah and heartfelt reflection on meanings.',
  },
  {
    id: 'alafasy',
    name: 'Sheikh Mishary Rashid Alafasy',
    origin: 'Kuwait',
    style: 'Clear Melodic Murattal',
    licenseNote: 'Open Islamic Audio Distribution',
    baseUrl: 'https://download.quranicaudio.com/quran/mishaari_raashid_al_afaasy',
    everyayahFolder: 'Alafasy_128kbps',
    tajwidNote: 'Crisp Hijazi-influenced clarity and smooth transitions, widely used for memorization and daily study.',
  },
  {
    id: 'ghamdi',
    name: 'Sheikh Saad Al-Ghamdi',
    origin: 'Saudi Arabia',
    style: 'Measured Haramain Murattal',
    licenseNote: 'Open Islamic Audio Archive',
    baseUrl: 'https://download.quranicaudio.com/quran/sa3d_al-ghaamidi/complete',
    everyayahFolder: 'Ghamadi_40kbps',
    tajwidNote: 'Steady rhythmic flow and serene Tarawih pacing ideal for following along verse-by-verse.',
  },
  {
    id: 'sudais',
    name: 'Sheikh Abdurrahman As-Sudais',
    origin: 'Makkah al-Mukarramah',
    style: 'Masjid al-Haram Recitation',
    licenseNote: 'Open Haramain Audio Archive',
    baseUrl: 'https://download.quranicaudio.com/quran/abdurrahmaan_as-sudays',
    everyayahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    tajwidNote: 'Distinctive Makkah sanctuary cadence with strong emphasis on stops (Waqf) and expressive clarity.',
  },
];

export const SURAH_LIST: SurahMeta[] = [
  { number: 1, arabicName: 'الفاتحة', englishName: 'Al-Fatihah', englishTranslation: 'The Opening', ayahCount: 7, revelationType: 'Meccan' },
  { number: 2, arabicName: 'البقرة', englishName: 'Al-Baqarah', englishTranslation: 'The Cow', ayahCount: 286, revelationType: 'Medinan' },
  { number: 3, arabicName: 'آل عمران', englishName: 'Aal-Imran', englishTranslation: 'Family of Imran', ayahCount: 200, revelationType: 'Medinan' },
  { number: 4, arabicName: 'النساء', englishName: 'An-Nisa', englishTranslation: 'The Women', ayahCount: 176, revelationType: 'Medinan' },
  { number: 5, arabicName: 'المائدة', englishName: "Al-Ma'idah", englishTranslation: 'The Table Spread', ayahCount: 120, revelationType: 'Medinan' },
  { number: 6, arabicName: 'الأنعام', englishName: "Al-An'am", englishTranslation: 'The Cattle', ayahCount: 165, revelationType: 'Meccan' },
  { number: 7, arabicName: 'الأعراف', englishName: "Al-A'raf", englishTranslation: 'The Heights', ayahCount: 206, revelationType: 'Meccan' },
  { number: 8, arabicName: 'الأنفال', englishName: 'Al-Anfal', englishTranslation: 'The Spoils of War', ayahCount: 75, revelationType: 'Medinan' },
  { number: 9, arabicName: 'التوبة', englishName: 'At-Tawbah', englishTranslation: 'The Repentance', ayahCount: 129, revelationType: 'Medinan' },
  { number: 10, arabicName: 'يونس', englishName: 'Yunus', englishTranslation: 'Jonah', ayahCount: 109, revelationType: 'Meccan' },
  { number: 11, arabicName: 'هود', englishName: 'Hud', englishTranslation: 'Hud', ayahCount: 123, revelationType: 'Meccan' },
  { number: 12, arabicName: 'يوسف', englishName: 'Yusuf', englishTranslation: 'Joseph', ayahCount: 111, revelationType: 'Meccan' },
  { number: 13, arabicName: 'الرعد', englishName: "Ar-Ra'd", englishTranslation: 'The Thunder', ayahCount: 43, revelationType: 'Medinan' },
  { number: 14, arabicName: 'إبراهيم', englishName: 'Ibrahim', englishTranslation: 'Abraham', ayahCount: 52, revelationType: 'Meccan' },
  { number: 15, arabicName: 'الحجر', englishName: 'Al-Hijr', englishTranslation: 'The Rocky Tract', ayahCount: 99, revelationType: 'Meccan' },
  { number: 16, arabicName: 'النحل', englishName: 'An-Nahl', englishTranslation: 'The Bee', ayahCount: 128, revelationType: 'Meccan' },
  { number: 17, arabicName: 'الإسراء', englishName: 'Al-Isra', englishTranslation: 'The Night Journey', ayahCount: 111, revelationType: 'Meccan' },
  { number: 18, arabicName: 'الكهف', englishName: 'Al-Kahf', englishTranslation: 'The Cave', ayahCount: 110, revelationType: 'Meccan' },
  { number: 19, arabicName: 'مريم', englishName: 'Maryam', englishTranslation: 'Mary', ayahCount: 98, revelationType: 'Meccan' },
  { number: 20, arabicName: 'طه', englishName: 'Ta-Ha', englishTranslation: 'Ta-Ha', ayahCount: 135, revelationType: 'Meccan' },
  { number: 21, arabicName: 'الأنبياء', englishName: 'Al-Anbiya', englishTranslation: 'The Prophets', ayahCount: 112, revelationType: 'Meccan' },
  { number: 22, arabicName: 'الحج', englishName: 'Al-Hajj', englishTranslation: 'The Pilgrimage', ayahCount: 78, revelationType: 'Medinan' },
  { number: 23, arabicName: 'المؤمنون', englishName: "Al-Mu'minun", englishTranslation: 'The Believers', ayahCount: 118, revelationType: 'Meccan' },
  { number: 24, arabicName: 'النور', englishName: 'An-Nur', englishTranslation: 'The Light', ayahCount: 64, revelationType: 'Medinan' },
  { number: 25, arabicName: 'الفرقان', englishName: 'Al-Furqan', englishTranslation: 'The Criterion', ayahCount: 77, revelationType: 'Meccan' },
  { number: 26, arabicName: 'الشعراء', englishName: "Ash-Shu'ara", englishTranslation: 'The Poets', ayahCount: 227, revelationType: 'Meccan' },
  { number: 27, arabicName: 'النمل', englishName: 'An-Naml', englishTranslation: 'The Ant', ayahCount: 93, revelationType: 'Meccan' },
  { number: 28, arabicName: 'القصص', englishName: 'Al-Qasas', englishTranslation: 'The Stories', ayahCount: 88, revelationType: 'Meccan' },
  { number: 29, arabicName: 'العنكبوت', englishName: 'Al-Ankabut', englishTranslation: 'The Spider', ayahCount: 69, revelationType: 'Meccan' },
  { number: 30, arabicName: 'الروم', englishName: 'Ar-Rum', englishTranslation: 'The Romans', ayahCount: 60, revelationType: 'Meccan' },
  { number: 31, arabicName: 'لقمان', englishName: 'Luqman', englishTranslation: 'Luqman', ayahCount: 34, revelationType: 'Meccan' },
  { number: 32, arabicName: 'السجدة', englishName: 'As-Sajdah', englishTranslation: 'The Prostration', ayahCount: 30, revelationType: 'Meccan' },
  { number: 33, arabicName: 'الأحزاب', englishName: 'Al-Ahzab', englishTranslation: 'The Combined Forces', ayahCount: 73, revelationType: 'Medinan' },
  { number: 34, arabicName: 'سبأ', englishName: 'Saba', englishTranslation: 'Sheba', ayahCount: 54, revelationType: 'Meccan' },
  { number: 35, arabicName: 'فاطر', englishName: 'Fatir', englishTranslation: 'Originator', ayahCount: 45, revelationType: 'Meccan' },
  { number: 36, arabicName: 'يس', englishName: 'Ya-Sin', englishTranslation: 'Ya Sin', ayahCount: 83, revelationType: 'Meccan' },
  { number: 37, arabicName: 'الصافات', englishName: 'As-Saffat', englishTranslation: 'Those Drawn Up in Ranks', ayahCount: 182, revelationType: 'Meccan' },
  { number: 38, arabicName: 'ص', englishName: 'Sad', englishTranslation: 'Sad', ayahCount: 88, revelationType: 'Meccan' },
  { number: 39, arabicName: 'الزمر', englishName: 'Az-Zumar', englishTranslation: 'The Troops', ayahCount: 75, revelationType: 'Meccan' },
  { number: 40, arabicName: 'غافر', englishName: 'Ghafir', englishTranslation: 'The Forgiver', ayahCount: 85, revelationType: 'Meccan' },
  { number: 41, arabicName: 'فصلت', englishName: 'Fussilat', englishTranslation: 'Explained in Detail', ayahCount: 54, revelationType: 'Meccan' },
  { number: 42, arabicName: 'الشورى', englishName: 'Ash-Shura', englishTranslation: 'The Consultation', ayahCount: 53, revelationType: 'Meccan' },
  { number: 43, arabicName: 'الزخرف', englishName: 'Az-Zukhruf', englishTranslation: 'Ornaments of Gold', ayahCount: 89, revelationType: 'Meccan' },
  { number: 44, arabicName: 'الدخان', englishName: 'Ad-Dukhan', englishTranslation: 'The Smoke', ayahCount: 59, revelationType: 'Meccan' },
  { number: 45, arabicName: 'الجاثية', englishName: 'Al-Jathiyah', englishTranslation: 'The Crouching', ayahCount: 37, revelationType: 'Meccan' },
  { number: 46, arabicName: 'الأحقاف', englishName: 'Al-Ahqaf', englishTranslation: 'The Wind-Curved Sandhills', ayahCount: 35, revelationType: 'Meccan' },
  { number: 47, arabicName: 'محمد', englishName: 'Muhammad', englishTranslation: 'Muhammad', ayahCount: 38, revelationType: 'Medinan' },
  { number: 48, arabicName: 'الفتح', englishName: 'Al-Fath', englishTranslation: 'The Victory', ayahCount: 29, revelationType: 'Medinan' },
  { number: 49, arabicName: 'الحجرات', englishName: 'Al-Hujurat', englishTranslation: 'The Rooms', ayahCount: 18, revelationType: 'Medinan' },
  { number: 50, arabicName: 'ق', englishName: 'Qaf', englishTranslation: 'Qaf', ayahCount: 45, revelationType: 'Meccan' },
  { number: 51, arabicName: 'الذاريات', englishName: 'Adh-Dhariyat', englishTranslation: 'The Winnowing Winds', ayahCount: 60, revelationType: 'Meccan' },
  { number: 52, arabicName: 'الطور', englishName: 'At-Tur', englishTranslation: 'The Mount', ayahCount: 49, revelationType: 'Meccan' },
  { number: 53, arabicName: 'النجم', englishName: 'An-Najm', englishTranslation: 'The Star', ayahCount: 62, revelationType: 'Meccan' },
  { number: 54, arabicName: 'القمر', englishName: 'Al-Qamar', englishTranslation: 'The Moon', ayahCount: 55, revelationType: 'Meccan' },
  { number: 55, arabicName: 'الرحمن', englishName: 'Ar-Rahman', englishTranslation: 'The Beneficent', ayahCount: 78, revelationType: 'Medinan' },
  { number: 56, arabicName: 'الواقعة', englishName: "Al-Waqi'ah", englishTranslation: 'The Inevitable', ayahCount: 96, revelationType: 'Meccan' },
  { number: 57, arabicName: 'الحديد', englishName: 'Al-Hadid', englishTranslation: 'The Iron', ayahCount: 29, revelationType: 'Medinan' },
  { number: 58, arabicName: 'المجادلة', englishName: 'Al-Mujadilah', englishTranslation: 'The Pleading Woman', ayahCount: 22, revelationType: 'Medinan' },
  { number: 59, arabicName: 'الحشر', englishName: 'Al-Hashr', englishTranslation: 'The Exile', ayahCount: 24, revelationType: 'Medinan' },
  { number: 60, arabicName: 'الممتحنة', englishName: 'Al-Mumtahanah', englishTranslation: 'She That Is Examined', ayahCount: 13, revelationType: 'Medinan' },
  { number: 61, arabicName: 'الصف', englishName: 'As-Saff', englishTranslation: 'The Ranks', ayahCount: 14, revelationType: 'Medinan' },
  { number: 62, arabicName: 'الجمعة', englishName: "Al-Jumu'ah", englishTranslation: 'The Congregation', ayahCount: 11, revelationType: 'Medinan' },
  { number: 63, arabicName: 'المنافقون', englishName: 'Al-Munafiqun', englishTranslation: 'The Hypocrites', ayahCount: 11, revelationType: 'Medinan' },
  { number: 64, arabicName: 'التغابن', englishName: 'At-Taghabun', englishTranslation: 'Mutual Disillusion', ayahCount: 18, revelationType: 'Medinan' },
  { number: 65, arabicName: 'الطلاق', englishName: 'At-Talaq', englishTranslation: 'The Divorce', ayahCount: 12, revelationType: 'Medinan' },
  { number: 66, arabicName: 'التحريم', englishName: 'At-Tahrim', englishTranslation: 'The Prohibition', ayahCount: 12, revelationType: 'Medinan' },
  { number: 67, arabicName: 'الملك', englishName: 'Al-Mulk', englishTranslation: 'The Sovereignty', ayahCount: 30, revelationType: 'Meccan' },
  { number: 68, arabicName: 'القلم', englishName: 'Al-Qalam', englishTranslation: 'The Pen', ayahCount: 52, revelationType: 'Meccan' },
  { number: 69, arabicName: 'الحاقة', englishName: 'Al-Haqqah', englishTranslation: 'The Reality', ayahCount: 52, revelationType: 'Meccan' },
  { number: 70, arabicName: 'المعارج', englishName: "Al-Ma'arij", englishTranslation: 'The Ascending Stairways', ayahCount: 44, revelationType: 'Meccan' },
  { number: 71, arabicName: 'نوح', englishName: 'Nuh', englishTranslation: 'Noah', ayahCount: 28, revelationType: 'Meccan' },
  { number: 72, arabicName: 'الجن', englishName: 'Al-Jinn', englishTranslation: 'The Jinn', ayahCount: 28, revelationType: 'Meccan' },
  { number: 73, arabicName: 'المزمل', englishName: 'Al-Muzzammil', englishTranslation: 'The Enshrouded One', ayahCount: 20, revelationType: 'Meccan' },
  { number: 74, arabicName: 'المدثر', englishName: 'Al-Muddaththir', englishTranslation: 'The Cloaked One', ayahCount: 56, revelationType: 'Meccan' },
  { number: 75, arabicName: 'القيامة', englishName: 'Al-Qiyamah', englishTranslation: 'The Resurrection', ayahCount: 40, revelationType: 'Meccan' },
  { number: 76, arabicName: 'الإنسان', englishName: 'Al-Insan', englishTranslation: 'The Human', ayahCount: 31, revelationType: 'Medinan' },
  { number: 77, arabicName: 'المرسلات', englishName: 'Al-Mursalat', englishTranslation: 'The Emissaries', ayahCount: 50, revelationType: 'Meccan' },
  { number: 78, arabicName: 'النبأ', englishName: 'An-Naba', englishTranslation: 'The Tidings', ayahCount: 40, revelationType: 'Meccan' },
  { number: 79, arabicName: 'النازعات', englishName: "An-Nazi'at", englishTranslation: 'Those Who Drag Forth', ayahCount: 46, revelationType: 'Meccan' },
  { number: 80, arabicName: 'عبس', englishName: 'Abasa', englishTranslation: 'He Frowned', ayahCount: 42, revelationType: 'Meccan' },
  { number: 81, arabicName: 'التكوير', englishName: 'At-Takwir', englishTranslation: 'The Overthrowing', ayahCount: 29, revelationType: 'Meccan' },
  { number: 82, arabicName: 'الانفطار', englishName: 'Al-Infitar', englishTranslation: 'The Cleaving', ayahCount: 19, revelationType: 'Meccan' },
  { number: 83, arabicName: 'المطففين', englishName: 'Al-Mutaffifin', englishTranslation: 'Defrauding', ayahCount: 36, revelationType: 'Meccan' },
  { number: 84, arabicName: 'الانشقاق', englishName: 'Al-Inshiqaq', englishTranslation: 'The Sundering', ayahCount: 25, revelationType: 'Meccan' },
  { number: 85, arabicName: 'البروج', englishName: 'Al-Buruj', englishTranslation: 'Mansions of the Stars', ayahCount: 22, revelationType: 'Meccan' },
  { number: 86, arabicName: 'الطارق', englishName: 'At-Tariq', englishTranslation: 'The Nightcomer', ayahCount: 17, revelationType: 'Meccan' },
  { number: 87, arabicName: 'الأعلى', englishName: "Al-A'la", englishTranslation: 'The Most High', ayahCount: 19, revelationType: 'Meccan' },
  { number: 88, arabicName: 'الغاشية', englishName: 'Al-Ghashiyah', englishTranslation: 'The Overwhelming', ayahCount: 26, revelationType: 'Meccan' },
  { number: 89, arabicName: 'الفجر', englishName: 'Al-Fajr', englishTranslation: 'The Dawn', ayahCount: 30, revelationType: 'Meccan' },
  { number: 90, arabicName: 'البلد', englishName: 'Al-Balad', englishTranslation: 'The City', ayahCount: 20, revelationType: 'Meccan' },
  { number: 91, arabicName: 'الشمس', englishName: 'Ash-Shams', englishTranslation: 'The Sun', ayahCount: 15, revelationType: 'Meccan' },
  { number: 92, arabicName: 'الليل', englishName: 'Al-Layl', englishTranslation: 'The Night', ayahCount: 21, revelationType: 'Meccan' },
  { number: 93, arabicName: 'الضحى', englishName: 'Ad-Duhaa', englishTranslation: 'The Morning Hours', ayahCount: 11, revelationType: 'Meccan' },
  { number: 94, arabicName: 'الشرح', englishName: 'Ash-Sharh', englishTranslation: 'The Relief', ayahCount: 8, revelationType: 'Meccan' },
  { number: 95, arabicName: 'التين', englishName: 'At-Tin', englishTranslation: 'The Fig', ayahCount: 8, revelationType: 'Meccan' },
  { number: 96, arabicName: 'العلق', englishName: 'Al-Alaq', englishTranslation: 'The Clot', ayahCount: 19, revelationType: 'Meccan' },
  { number: 97, arabicName: 'القدر', englishName: 'Al-Qadr', englishTranslation: 'The Power', ayahCount: 5, revelationType: 'Meccan' },
  { number: 98, arabicName: 'البينة', englishName: 'Al-Bayyinah', englishTranslation: 'The Clear Proof', ayahCount: 8, revelationType: 'Medinan' },
  { number: 99, arabicName: 'الزلزلة', englishName: 'Az-Zalzalah', englishTranslation: 'The Earthquake', ayahCount: 8, revelationType: 'Medinan' },
  { number: 100, arabicName: 'العاديات', englishName: 'Al-Adiyat', englishTranslation: 'The Courser', ayahCount: 11, revelationType: 'Meccan' },
  { number: 101, arabicName: 'القارعة', englishName: "Al-Qari'ah", englishTranslation: 'The Calamity', ayahCount: 11, revelationType: 'Meccan' },
  { number: 102, arabicName: 'التكاثر', englishName: 'At-Takathur', englishTranslation: 'The Rivalry in World Increase', ayahCount: 8, revelationType: 'Meccan' },
  { number: 103, arabicName: 'العصر', englishName: 'Al-Asr', englishTranslation: 'The Declining Day', ayahCount: 3, revelationType: 'Meccan' },
  { number: 104, arabicName: 'الهمزة', englishName: 'Al-Humazah', englishTranslation: 'The Traducer', ayahCount: 9, revelationType: 'Meccan' },
  { number: 105, arabicName: 'الفيل', englishName: 'Al-Fil', englishTranslation: 'The Elephant', ayahCount: 5, revelationType: 'Meccan' },
  { number: 106, arabicName: 'قريش', englishName: 'Quraysh', englishTranslation: 'Quraysh', ayahCount: 4, revelationType: 'Meccan' },
  { number: 107, arabicName: 'الماعون', englishName: "Al-Ma'un", englishTranslation: 'The Small Kindnesses', ayahCount: 7, revelationType: 'Meccan' },
  { number: 108, arabicName: 'الكوثر', englishName: 'Al-Kawthar', englishTranslation: 'The Abundance', ayahCount: 3, revelationType: 'Meccan' },
  { number: 109, arabicName: 'الكافرون', englishName: 'Al-Kafirun', englishTranslation: 'The Disbelievers', ayahCount: 6, revelationType: 'Meccan' },
  { number: 110, arabicName: 'النصر', englishName: 'An-Nasr', englishTranslation: 'The Divine Support', ayahCount: 3, revelationType: 'Medinan' },
  { number: 111, arabicName: 'المسد', englishName: 'Al-Masad', englishTranslation: 'The Palm Fiber', ayahCount: 5, revelationType: 'Meccan' },
  { number: 112, arabicName: 'الإخلاص', englishName: 'Al-Ikhlas', englishTranslation: 'The Sincerity', ayahCount: 4, revelationType: 'Meccan' },
  { number: 113, arabicName: 'الفلق', englishName: 'Al-Falaq', englishTranslation: 'The Daybreak', ayahCount: 5, revelationType: 'Meccan' },
  { number: 114, arabicName: 'الناس', englishName: 'An-Nas', englishTranslation: 'Mankind', ayahCount: 6, revelationType: 'Meccan' },
];

export const ASMA_UL_HUSNA: AsmaName[] = [
  { number: 1, arabic: 'الرَّحْمَٰنُ', transliteration: 'Ar-Rahman', meaning: 'The Entirely Merciful' },
  { number: 2, arabic: 'الرَّحِيمُ', transliteration: 'Ar-Rahim', meaning: 'The Especially Merciful' },
  { number: 3, arabic: 'الْمَلِكُ', transliteration: 'Al-Malik', meaning: 'The Sovereign Lord' },
  { number: 4, arabic: 'الْقُدُّوسُ', transliteration: 'Al-Quddus', meaning: 'The Absolutely Pure' },
  { number: 5, arabic: 'السَّلَامُ', transliteration: 'As-Salam', meaning: 'The Source of Peace' },
  { number: 6, arabic: 'الْمُؤْمِنُ', transliteration: "Al-Mu'min", meaning: 'The Granter of Security' },
  { number: 7, arabic: 'الْمُهَيْمِنُ', transliteration: 'Al-Muhaymin', meaning: 'The Guardian & Witness' },
  { number: 8, arabic: 'الْعَزِيزُ', transliteration: 'Al-Aziz', meaning: 'The Almighty' },
  { number: 9, arabic: 'الْجَبَّارُ', transliteration: 'Al-Jabbar', meaning: 'The Compeller & Restorer' },
  { number: 10, arabic: 'الْمُتَكَبِّرُ', transliteration: 'Al-Mutakabbir', meaning: 'The Supreme in Majesty' },
  { number: 11, arabic: 'الْخَالِقُ', transliteration: 'Al-Khaliq', meaning: 'The Creator' },
  { number: 12, arabic: 'الْبَارِئُ', transliteration: "Al-Bari'", meaning: 'The Evolver' },
  { number: 13, arabic: 'الْمُصَوِّرُ', transliteration: 'Al-Musawwir', meaning: 'The Fashioner' },
  { number: 14, arabic: 'الْغَفَّارُ', transliteration: 'Al-Ghaffar', meaning: 'The Perpetual Forgiver' },
  { number: 15, arabic: 'الْقَهَّارُ', transliteration: 'Al-Qahhar', meaning: 'The Subduer' },
  { number: 16, arabic: 'الْوَهَّابُ', transliteration: 'Al-Wahhab', meaning: 'The Supreme Bestower' },
  { number: 17, arabic: 'الرَّزَّاقُ', transliteration: 'Ar-Razzaq', meaning: 'The Provider' },
  { number: 18, arabic: 'الْفَتَّاحُ', transliteration: 'Al-Fattah', meaning: 'The Opener of Victory' },
  { number: 19, arabic: 'الْعَلِيمُ', transliteration: 'Al-Alim', meaning: 'The All-Knowing' },
  { number: 20, arabic: 'الْقَابِضُ', transliteration: 'Al-Qabid', meaning: 'The Withholder' },
  { number: 21, arabic: 'الْبَاسِطُ', transliteration: 'Al-Basit', meaning: 'The Expander' },
  { number: 22, arabic: 'الْخَافِضُ', transliteration: 'Al-Khafid', meaning: 'The Reducer' },
  { number: 23, arabic: 'الرَّافِعُ', transliteration: "Ar-Rafi'", meaning: 'The Exalter' },
  { number: 24, arabic: 'الْمُعِزُّ', transliteration: "Al-Mu'izz", meaning: 'The Honourer' },
  { number: 25, arabic: 'الْمُذِلُّ', transliteration: 'Al-Mudhill', meaning: 'The Humbler' },
  { number: 26, arabic: 'السَّمِيعُ', transliteration: "As-Sami'", meaning: 'The All-Hearing' },
  { number: 27, arabic: 'الْبَصِيرُ', transliteration: 'Al-Basir', meaning: 'The All-Seeing' },
  { number: 28, arabic: 'الْحَكَمُ', transliteration: 'Al-Hakam', meaning: 'The Impartial Judge' },
  { number: 29, arabic: 'الْعَدْلُ', transliteration: 'Al-Adl', meaning: 'The Utterly Just' },
  { number: 30, arabic: 'اللَّطِيفُ', transliteration: 'Al-Latif', meaning: 'The Subtle One' },
  { number: 31, arabic: 'الْخَبِيرُ', transliteration: 'Al-Khabir', meaning: 'The All-Aware' },
  { number: 32, arabic: 'الْحَلِيمُ', transliteration: 'Al-Halim', meaning: 'The Most Forbearing' },
  { number: 33, arabic: 'الْعَظِيمُ', transliteration: 'Al-Azim', meaning: 'The Magnificent' },
  { number: 34, arabic: 'الْغَفُورُ', transliteration: 'Al-Ghafur', meaning: 'The All-Forgiving' },
  { number: 35, arabic: 'الشَّكُورُ', transliteration: 'Ash-Shakur', meaning: 'The Most Appreciative' },
  { number: 36, arabic: 'الْعَلِيُّ', transliteration: 'Al-Aliyy', meaning: 'The Most High' },
  { number: 37, arabic: 'الْكَبِيرُ', transliteration: 'Al-Kabir', meaning: 'The Most Great' },
  { number: 38, arabic: 'الْحَفِيظُ', transliteration: 'Al-Hafiz', meaning: 'The Preserver' },
  { number: 39, arabic: 'الْمُقِيتُ', transliteration: 'Al-Muqit', meaning: 'The Sustainer' },
  { number: 40, arabic: 'الْحَسِيبُ', transliteration: 'Al-Hasib', meaning: 'The Reckoner' },
  { number: 41, arabic: 'الْجَلِيلُ', transliteration: 'Al-Jalil', meaning: 'The Majestic' },
  { number: 42, arabic: 'الْكَرِيمُ', transliteration: 'Al-Karim', meaning: 'The Most Generous' },
  { number: 43, arabic: 'الرَّقِيبُ', transliteration: 'Ar-Raqib', meaning: 'The Watchful' },
  { number: 44, arabic: 'الْمُجِيبُ', transliteration: 'Al-Mujib', meaning: 'The Responsive One' },
  { number: 45, arabic: 'الْوَاسِعُ', transliteration: "Al-Wasi'", meaning: 'The All-Encompassing' },
  { number: 46, arabic: 'الْحَكِيمُ', transliteration: 'Al-Hakim', meaning: 'The All-Wise' },
  { number: 47, arabic: 'الْوَدُودُ', transliteration: 'Al-Wadud', meaning: 'The Most Loving' },
  { number: 48, arabic: 'الْمَجِيدُ', transliteration: 'Al-Majid', meaning: 'The Most Glorious' },
  { number: 49, arabicName: '', arabic: 'الْبَاعِثُ', transliteration: "Al-Ba'ith", meaning: 'The Resurrector' } as AsmaName,
  { number: 50, arabic: 'الشَّهِيدُ', transliteration: 'Ash-Shahid', meaning: 'The All-Witnessing' },
  { number: 51, arabic: 'الْحَقُّ', transliteration: 'Al-Haqq', meaning: 'The Absolute Truth' },
  { number: 52, arabic: 'الْوَكِيلُ', transliteration: 'Al-Wakil', meaning: 'The Trustee' },
  { number: 53, arabic: 'الْقَوِيُّ', transliteration: 'Al-Qawiyy', meaning: 'The All-Strong' },
  { number: 54, arabic: 'الْمَتِينُ', transliteration: 'Al-Matin', meaning: 'The Firm One' },
  { number: 55, arabic: 'الْوَلِيُّ', transliteration: 'Al-Waliyy', meaning: 'The Protecting Associate' },
  { number: 56, arabic: 'الْحَمِيدُ', transliteration: 'Al-Hamid', meaning: 'The Praiseworthy' },
  { number: 57, arabic: 'الْمُحْصِي', transliteration: 'Al-Muhsi', meaning: 'The All-Enumerating' },
  { number: 58, arabic: 'الْمُبْدِئُ', transliteration: "Al-Mubdi'", meaning: 'The Originator' },
  { number: 59, arabic: 'الْمُعِيدُ', transliteration: "Al-Mu'id", meaning: 'The Restorer' },
  { number: 60, arabic: 'الْمُحْيِي', transliteration: 'Al-Muhyi', meaning: 'The Giver of Life' },
  { number: 61, arabic: 'الْمُمِيتُ', transliteration: 'Al-Mumit', meaning: 'The Bringer of Death' },
  { number: 62, arabic: 'الْحَيُّ', transliteration: 'Al-Hayy', meaning: 'The Ever-Living' },
  { number: 63, arabic: 'الْقَيُّومُ', transliteration: 'Al-Qayyum', meaning: 'The Sustainer of All' },
  { number: 64, arabic: 'الْوَاجِدُ', transliteration: 'Al-Wajid', meaning: 'The Perceiver' },
  { number: 65, arabic: 'الْمَاجِدُ', transliteration: 'Al-Majid', meaning: 'The Illustrious' },
  { number: 66, arabic: 'الْوَاحِدُ', transliteration: 'Al-Wahid', meaning: 'The One' },
  { number: 67, arabic: 'الْأَحَدُ', transliteration: 'Al-Ahad', meaning: 'The Unique' },
  { number: 68, arabic: 'الصَّمَدُ', transliteration: 'As-Samad', meaning: 'The Eternal Refuge' },
  { number: 69, arabic: 'الْقَادِرُ', transliteration: 'Al-Qadir', meaning: 'The Omnipotent' },
  { number: 70, arabic: 'الْمُقْتَدِرُ', transliteration: 'Al-Muqtadir', meaning: 'The All-Powerful' },
  { number: 71, arabic: 'الْمُقَدِّمُ', transliteration: 'Al-Muqaddim', meaning: 'The Expediter' },
  { number: 72, arabic: 'الْمُؤَخِّرُ', transliteration: "Al-Mu'akhkhir", meaning: 'The Delayer' },
  { number: 73, arabic: 'الْأَوَّلُ', transliteration: 'Al-Awwal', meaning: 'The First' },
  { number: 74, arabic: 'الْآخِرُ', transliteration: 'Al-Akhir', meaning: 'The Last' },
  { number: 75, arabic: 'الظَّاهِرُ', transliteration: 'Az-Zahir', meaning: 'The Manifest' },
  { number: 76, arabic: 'الْبَاطِنُ', transliteration: 'Al-Batin', meaning: 'The Hidden One' },
  { number: 77, arabic: 'الْوَالِي', transliteration: 'Al-Wali', meaning: 'The Sole Governor' },
  { number: 78, arabic: 'الْمُتَعَالِي', transliteration: "Al-Muta'ali", meaning: 'The Self-Exalted' },
  { number: 79, arabic: 'الْبَرُّ', transliteration: 'Al-Barr', meaning: 'The Source of All Goodness' },
  { number: 80, arabic: 'التَّوَّابُ', transliteration: 'At-Tawwab', meaning: 'The Acceptor of Repentance' },
  { number: 81, arabic: 'الْمُنْتَقِمُ', transliteration: 'Al-Muntaqim', meaning: 'The Avenger' },
  { number: 82, arabic: 'الْعَفُوُّ', transliteration: 'Al-Afuww', meaning: 'The Pardoner' },
  { number: 83, arabic: 'الرَّؤُوفُ', transliteration: "Ar-Ra'uf", meaning: 'The Most Kind' },
  { number: 84, arabic: 'مَالِكُ الْمُلْكِ', transliteration: 'Malik-ul-Mulk', meaning: 'Master of Sovereignty' },
  { number: 85, arabic: 'ذُو الْجَلَالِ وَالْإِكْرَامِ', transliteration: 'Dhul-Jalali wal-Ikram', meaning: 'Lord of Majesty & Generosity' },
  { number: 86, arabic: 'الْمُقْسِطُ', transliteration: 'Al-Muqsit', meaning: 'The Equitable' },
  { number: 87, arabic: 'الْجَامِعُ', transliteration: "Al-Jami'", meaning: 'The Gatherer' },
  { number: 88, arabic: 'الْغَنِيُّ', transliteration: 'Al-Ghaniyy', meaning: 'The Self-Sufficient' },
  { number: 89, arabic: 'الْمُغْنِي', transliteration: 'Al-Mughni', meaning: 'The Enricher' },
  { number: 90, arabic: 'الْمَانِعُ', transliteration: "Al-Mani'", meaning: 'The Preventer' },
  { number: 91, arabic: 'الضَّارُّ', transliteration: 'Ad-Darr', meaning: 'The Distresser' },
  { number: 92, arabic: 'النَّافِعُ', transliteration: "An-Nafi'", meaning: 'The Propitious' },
  { number: 93, arabic: 'النُّورُ', transliteration: 'An-Nur', meaning: 'The Light' },
  { number: 94, arabic: 'الْهَادِي', transliteration: 'Al-Hadi', meaning: 'The Guide' },
  { number: 95, arabic: 'الْبَدِيعُ', transliteration: "Al-Badi'", meaning: 'The Incomparable Originator' },
  { number: 96, arabic: 'الْبَاقِي', transliteration: 'Al-Baqi', meaning: 'The Ever-Surviving' },
  { number: 97, arabic: 'الْوَارِثُ', transliteration: 'Al-Warith', meaning: 'The Inheritor' },
  { number: 98, arabic: 'الرَّشِيدُ', transliteration: 'Ar-Rashid', meaning: 'The Guide to the Right Path' },
  { number: 99, arabic: 'الصَّبُورُ', transliteration: 'As-Sabur', meaning: 'The Patient One' },
];

export const DAILY_DUAS: DuaItem[] = [
  {
    id: 'knowledge',
    title: 'Seeking Beneficial Knowledge',
    occasion: 'Study & Reflection',
    arabic: 'رَبِّ زِدْنِي عِلْمًا',
    transliteration: 'Rabbi zidni ilma',
    english: 'My Lord, increase me in knowledge.',
    reference: 'Surah Ta-Ha 20:114',
  },
  {
    id: 'parents',
    title: 'Mercy for Parents',
    occasion: 'Daily Prayer & Gratitude',
    arabic: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    transliteration: 'Rabbir-hamhuma kama rabbayani saghira',
    english: 'My Lord, have mercy upon them both as they brought me up when I was small.',
    reference: 'Surah Al-Isra 17:24',
  },
  {
    id: 'goodness',
    title: 'Good in Both Worlds',
    occasion: 'Comprehensive Supplication',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina adhaban-nar',
    english: 'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the torment of the Fire.',
    reference: 'Surah Al-Baqarah 2:201',
  },
  {
    id: 'morning',
    title: 'Morning Remembrance',
    occasion: 'After Fajr',
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    transliteration: 'Asbahna wa asbahal-mulku lillahi wal-hamdulillahi la ilaha illAllahu wahdahu la sharika lah',
    english: 'We have reached the morning and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner.',
    reference: 'Sahih Muslim 2723',
  },
  {
    id: 'mosque-enter',
    title: 'Upon Entering the Mosque',
    occasion: 'Arrival at Sanctuary',
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    transliteration: 'Allahummaf-tah li abwaba rahmatik',
    english: 'O Allah, open for me the gates of Your mercy.',
    reference: 'Sahih Muslim 713',
  },
  {
    id: 'sleep',
    title: 'Before Sleeping',
    occasion: 'Nightly Peace',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'BismikAllahumma amutu wa ahya',
    english: 'In Your name, O Allah, I die and I live.',
    reference: 'Sahih al-Bukhari 6324',
  },
];

export const FIVE_PILLARS = [
  {
    number: '01',
    name: 'Shahadah',
    arabic: 'الشهادة',
    summary: 'Sincere declaration that there is no deity worthy of worship except Allah and Muhammad is His Messenger.',
  },
  {
    number: '02',
    name: 'Salah',
    arabic: 'الصلاة',
    summary: 'Five daily canonical prayers (Fajr, Dhuhr, Asr, Maghrib, Isha) establishing rhythm and presence with Allah.',
  },
  {
    number: '03',
    name: 'Zakat',
    arabic: 'الزكاة',
    summary: 'Annual purifying charity (2.5% of qualifying wealth above Nisab) supporting those in need.',
  },
  {
    number: '04',
    name: 'Sawm',
    arabic: 'الصوم',
    summary: 'Dawn-to-sunset fasting during the blessed month of Ramadan to cultivate self-restraint and gratitude.',
  },
  {
    number: '05',
    name: 'Hajj',
    arabic: 'الحج',
    summary: 'Pilgrimage to the Sacred House in Makkah at least once in a lifetime for those physically and financially able.',
  },
];

export const SIX_ARTICLES_OF_IMAN = [
  { title: 'Belief in Allah', detail: 'Oneness in Lordship, Worship, and Divine Names & Attributes.' },
  { title: 'Belief in Angels', detail: 'Honored creations of light fulfilling divine commands, including Jibril and Mika’il.' },
  { title: 'Belief in Revealed Books', detail: 'Tawrat, Zabur, Injil, and the preserved final revelation, the Noble Quran.' },
  { title: 'Belief in Prophets', detail: 'All messengers from Adam through Nuh, Ibrahim, Musa, Isa, and Muhammad (peace be upon them all).' },
  { title: 'Belief in the Last Day', detail: 'Accountability, Resurrection, and the eternal mercy and justice of Allah.' },
  { title: 'Belief in Divine Decree (Qadar)', detail: 'Allah’s all-encompassing knowledge, wisdom, and decree paired with human moral responsibility.' },
];

export const WORLD_CITIES: CityLocation[] = [
  { id: 'makkah', name: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, tzOffset: 3 },
  { id: 'madinah', name: 'Madinah', country: 'Saudi Arabia', lat: 24.4672, lng: 39.6111, tzOffset: 3 },
  { id: 'istanbul', name: 'Istanbul', country: 'Türkiye', lat: 41.0082, lng: 28.9784, tzOffset: 3 },
  { id: 'cairo', name: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357, tzOffset: 2 },
  { id: 'london', name: 'London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278, tzOffset: 0 },
  { id: 'newyork', name: 'New York', country: 'United States', lat: 40.7128, lng: -74.006, tzOffset: -5 },
  { id: 'jakarta', name: 'Jakarta', country: 'Indonesia', lat: -6.2088, lng: 106.8456, tzOffset: 7 },
  { id: 'kualalumpur', name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lng: 101.6869, tzOffset: 8 },
  { id: 'dhaka', name: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lng: 90.4125, tzOffset: 6 },
  { id: 'karachi', name: 'Karachi', country: 'Pakistan', lat: 24.8607, lng: 67.0011, tzOffset: 5 },
];

export const FALLBACK_FATIHAH_AYAHS = [
  {
    numberInSurah: 1,
    arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    transliteration: 'Bismillahir-Rahmanir-Rahim',
    english: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
  },
  {
    numberInSurah: 2,
    arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    transliteration: 'Al-hamdu lillahi Rabbil-alamin',
    english: '[All] praise is [due] to Allah, Lord of the worlds -',
  },
  {
    numberInSurah: 3,
    arabic: 'الرَّحْمَٰنِ الرَّحِيمِ',
    transliteration: 'Ar-Rahmanir-Rahim',
    english: 'The Entirely Merciful, the Especially Merciful,',
  },
  {
    numberInSurah: 4,
    arabic: 'مَالِكِ يَوْمِ الدِّينِ',
    transliteration: 'Maliki yawmid-din',
    english: 'Sovereign of the Day of Recompense.',
  },
  {
    numberInSurah: 5,
    arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
    transliteration: 'Iyyaka nabudu wa iyyaka nastain',
    english: 'It is You we worship and You we ask for help.',
  },
  {
    numberInSurah: 6,
    arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    transliteration: 'Ihdinas-siratal-mustaqim',
    english: 'Guide us to the straight path -',
  },
  {
    numberInSurah: 7,
    arabic: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    transliteration: 'Siratal-ladhina anamta alayhim ghayril-maghdubi alayhim wa lad-dallin',
    english: 'The path of those upon whom You have bestowed favor, not of those who have evoked [Your] anger or of those who are astray.',
  },
];

export const HADITH_COLLECTION: HadithItem[] = [
  {
    id: 'h1',
    category: 'Intentions & Faith',
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    transliteration: 'Innamal-amalu bin-niyyat, wa innama likullimri-in ma nawa',
    english: 'Actions are judged strictly by intentions, and every person shall have only that which they intended.',
    narrator: 'Umar ibn al-Khattab (RA)',
    source: 'Sahih al-Bukhari 1 · Sahih Muslim 1907',
  },
  {
    id: 'h2',
    category: 'Intentions & Faith',
    arabic: 'الدِّينُ النَّصِيحَةُ',
    transliteration: 'Ad-dinu an-nasihah',
    english: 'The religion is sincere goodwill and counsel — toward Allah, His Book, His Messenger, the leaders of the Muslims, and the general community.',
    narrator: 'Tamim ad-Dari (RA)',
    source: 'Sahih Muslim 55',
  },
  {
    id: 'h3',
    category: 'Intentions & Faith',
    arabic: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',
    transliteration: 'La yu-minu ahadukum hatta yuhibba li-akhihi ma yuhibbu linafsih',
    english: 'None of you truly believes until he loves for his brother and neighbor what he loves for himself.',
    narrator: 'Anas ibn Malik (RA)',
    source: 'Sahih al-Bukhari 13 · Sahih Muslim 45',
  },
  {
    id: 'h4',
    category: 'Character & Mercy',
    arabic: 'الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمَٰنُ، ارْحَمُوا مَنْ فِي الأَرْضِ يَرْحَمْكُمْ مَنْ فِي السَّمَاءِ',
    transliteration: 'Ar-rahimuna yarhamuhumur-Rahman, irhamu man fil-ardi yarhamkum man fis-sama',
    english: 'Those who show mercy will be shown mercy by the Most Merciful. Be merciful to those on earth, and the One above the heavens will have mercy upon you.',
    narrator: 'Abdullah ibn Amr (RA)',
    source: 'Jami at-Tirmidhi 1924 · Sunan Abi Dawud 4941',
  },
  {
    id: 'h5',
    category: 'Character & Mercy',
    arabic: 'لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ',
    transliteration: 'Laysash-shadidu bis-surah, innamash-shadidul-ladhi yamliku nafsahu indal-ghadab',
    english: 'The strong person is not the one who overpowers others in wrestling; rather, the truly strong one is the one who controls himself in moments of anger.',
    narrator: 'Abu Hurayrah (RA)',
    source: 'Sahih al-Bukhari 6114 · Sahih Muslim 2609',
  },
  {
    id: 'h6',
    category: 'Character & Mercy',
    arabic: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ',
    transliteration: 'Man kana yu-minu billahi wal-yawmil-akhiri fal-yaqul khayran aw li-yasmut',
    english: 'Whoever believes in Allah and the Last Day should speak what is good or remain silent.',
    narrator: 'Abu Hurayrah (RA)',
    source: 'Sahih al-Bukhari 6018 · Sahih Muslim 47',
  },
  {
    id: 'h7',
    category: 'Prayer & Worship',
    arabic: 'أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ فَأَكْثِرُوا الدُّعَاءَ',
    transliteration: 'Aqrabu ma yakunul-abdu min Rabbihi wa huwa sajid, fa-akthirud-dua',
    english: 'The closest a servant comes to his Lord is when he is in prostration (Sujud), so increase your supplications therein.',
    narrator: 'Abu Hurayrah (RA)',
    source: 'Sahih Muslim 482',
  },
  {
    id: 'h8',
    category: 'Prayer & Worship',
    arabic: 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ ثَقِيلَتَانِ فِي الْمِيزَانِ حَبِيبَتَانِ إِلَى الرَّحْمَٰنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    transliteration: 'Kalimatani khafifatani alal-lisan, thaqilatani fil-mizan, habibatani ilar-Rahman: SubhanAllahi wa bihamdihi, SubhanAllahil-Azim',
    english: 'Two phrases are light on the tongue, heavy on the scale of deeds, and beloved to the Most Merciful: Glory and praise be to Allah; Glory be to Allah the Supreme.',
    narrator: 'Abu Hurayrah (RA)',
    source: 'Sahih al-Bukhari 6406 · Sahih Muslim 2694',
  },
  {
    id: 'h9',
    category: 'Knowledge',
    arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    transliteration: 'Man salaka tariqan yaltamisu fihi ilman sahhalAllahu lahu bihi tariqan ilal-Jannah',
    english: 'Whoever travels a path in search of beneficial knowledge, Allah makes easy for him a path to Paradise.',
    narrator: 'Abu Hurayrah (RA)',
    source: 'Sahih Muslim 2699',
  },
  {
    id: 'h10',
    category: 'Knowledge',
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    transliteration: 'Khayrukum man taallamal-Qur-ana wa allamah',
    english: 'The best among you are those who learn the Quran and teach it to others.',
    narrator: 'Uthman ibn Affan (RA)',
    source: 'Sahih al-Bukhari 5027',
  },
  {
    id: 'h11',
    category: 'Charity',
    arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
    transliteration: 'Tabassumuka fi wajhi akhika laka sadaqah',
    english: 'Your warm smile in the face of your brother or sister is an act of charity.',
    narrator: 'Abu Dharr al-Ghifari (RA)',
    source: 'Jami at-Tirmidhi 1956',
  },
  {
    id: 'h12',
    category: 'Charity',
    arabic: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ',
    transliteration: 'Ma naqasat sadaqatun min mal',
    english: 'Charity never diminishes wealth; rather, Allah increases the honor of one who forgives and humbles himself.',
    narrator: 'Abu Hurayrah (RA)',
    source: 'Sahih Muslim 2588',
  },
  {
    id: 'h13',
    category: 'Patience',
    arabic: 'عَجَبًا لِأَمْرِ الْمُؤْمِنِ إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْرًا لَهُ',
    transliteration: 'Ajaban li-amril-mu-min, inna amrahu kullahu khayr; in asabathu sarrau shakara fakana khayran lah, wa in asabathu darrau sabara fakana khayran lah',
    english: 'How remarkable is the affair of the believer! All of it is good: if ease comes, he gives thanks and it is good for him; if hardship strikes, he shows patience and it is good for him.',
    narrator: 'Suhayb ar-Rumi (RA)',
    source: 'Sahih Muslim 2999',
  },
  {
    id: 'h14',
    category: 'Patience',
    arabic: 'يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا',
    transliteration: 'Yassiru wa la tuassiru, wa bashshiru wa la tunaffiru',
    english: 'Make things easy and do not make them difficult; give glad tidings and do not drive people away.',
    narrator: 'Anas ibn Malik (RA)',
    source: 'Sahih al-Bukhari 69 · Sahih Muslim 1734',
  },
];

export const TAJWID_RULES: TajwidRule[] = [
  {
    id: 'ghunnah',
    name: 'Ghunnah (Nasal Resonance)',
    arabicName: 'الغُنَّة',
    letters: 'نّ · مّ (Doubled Noon & Meem)',
    explanation: 'Hold a clear, gentle nasal resonance from the nasal passage (Khayshum) for two full counts (Harakat) whenever Noon or Meem carries a Shaddah.',
    exampleSurah: 114,
    exampleAyah: 1,
    exampleArabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
    exampleTranslit: 'Qul audhu bi-Rabbin-nnas',
    exampleEnglish: 'Say, "I seek refuge in the Lord of mankind."',
  },
  {
    id: 'qalqalah',
    name: 'Qalqalah (Echoing Articulation)',
    arabicName: 'القَلْقَلَة',
    letters: 'ق · ط · ب · ج · د (Qutbu Jaddin)',
    explanation: 'When any of these five letters appears with a Sukoon (or at a verse pause), release it with a crisp, slight echoing bounce without adding a vowel.',
    exampleSurah: 112,
    exampleAyah: 1,
    exampleArabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
    exampleTranslit: 'Qul huwAllahu Ahad(d)',
    exampleEnglish: 'Say, "He is Allah, [who is] One."',
  },
  {
    id: 'madd',
    name: 'Madd Muttasil (Connected Elongation)',
    arabicName: 'المَدُّ المُتَّصِل',
    letters: 'ا · و · ي followed by ء in one word',
    explanation: 'When a vowel elongation letter (Alif, Waw, or Ya) is followed by a Hamzah within the same word, smoothly sustain the vowel for 4 to 5 counts.',
    exampleSurah: 110,
    exampleAyah: 1,
    exampleArabic: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ',
    exampleTranslit: 'Idha jaaaa-a nasrullahi wal-fath',
    exampleEnglish: 'When the victory of Allah has come and the conquest.',
  },
  {
    id: 'ikhfa',
    name: 'Ikhfa Haqiqi (Concealed Noon)',
    arabicName: 'الإِخْفَاء الحَقِيقِي',
    letters: 'نْ / Tanween before 15 letters (ص ذ ث ك ج ش ق س د ط ز ف ت ض ظ)',
    explanation: 'Blend the Noon Sakinah or Tanween softly between clarity and merging with a two-count Ghunnah while preparing the tongue for the following letter.',
    exampleSurah: 103,
    exampleAyah: 2,
    exampleArabic: 'إِنَّ الْإِنسَانَ لَفِي خُسْرٍ',
    exampleTranslit: 'Innal-in(n)sana lafi khusr',
    exampleEnglish: 'Indeed, mankind is in loss.',
  },
  {
    id: 'idgham',
    name: 'Idgham with Ghunnah (Merging)',
    arabicName: 'الإِدْغَام بِغُنَّة',
    letters: 'نْ / Tanween before ي · ن · م · و',
    explanation: 'Merge Noon Sakinah or Tanween smoothly into the following letter (Ya, Noon, Meem, Waw) accompanied by a two-count nasal resonance.',
    exampleSurah: 111,
    exampleAyah: 1,
    exampleArabic: 'تَبَّتْ يَدَا أَبِي لَهَبٍ وَتَبَّ',
    exampleTranslit: 'Tabbat yada Abi Lahabiw-wa tabb',
    exampleEnglish: 'May the hands of Abu Lahab be ruined, and ruined is he.',
  },
  {
    id: 'tafkhim',
    name: 'Tafkhim (Heavy Elevated Letters)',
    arabicName: 'التَّفْخِيم',
    letters: 'خ · ص · ض · غ · ط · ق · ظ',
    explanation: 'Raise the back of the tongue toward the soft palate to produce a deep, full-bodied acoustic resonance distinct from light (Tarqiq) letters.',
    exampleSurah: 1,
    exampleAyah: 6,
    exampleArabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    exampleTranslit: 'Ihdinas-Siratal-Mustaqim',
    exampleEnglish: 'Guide us to the straight path.',
  },
];

export const SEERAH_MILESTONES: SeerahMilestone[] = [
  {
    year: '570 CE',
    title: 'Birth in Makkah (Year of the Elephant)',
    arabic: 'المولد النبوي',
    summary: 'Born into the noble Banu Hashim clan of Quraysh; orphaned early and raised with upright integrity, earning the title Al-Amin (The Trustworthy).',
  },
  {
    year: '610 CE',
    title: 'First Revelation in Cave Hira',
    arabic: 'نزول الوحي',
    summary: 'At age 40 during solitary contemplation on Mount Jabal al-Noor, Angel Jibril delivered the opening verses of Surah Al-Alaq: "Read in the name of your Lord."',
  },
  {
    year: '619 CE',
    title: 'Al-Isra wal-Mi’raj (Night Journey)',
    arabic: 'الإسراء والمعراج',
    summary: 'Miraculous night journey from Makkah to Masjid al-Aqsa and ascension through the heavens, where the five daily prayers were gifted.',
  },
  {
    year: '622 CE (1 AH)',
    title: 'The Hijrah to Madinah',
    arabic: 'الهجرة النبوية',
    summary: 'Migration to Madinah marking the beginning of the Islamic Hijri calendar, followed by the Charter of Madinah uniting diverse communities.',
  },
  {
    year: '628 CE (6 AH)',
    title: 'Treaty of Hudaybiyyah',
    arabic: 'صلح الحديبية',
    summary: 'A strategic peace accord establishing ten years of truce, opening hearts across Arabia to peaceful dialogue and Islam.',
  },
  {
    year: '630 CE (8 AH)',
    title: 'Peaceful Opening of Makkah',
    arabic: 'فتح مكة',
    summary: 'Entered Makkah in humility and declared general amnesty to former adversaries, purifying the Sacred Kaaba for monotheistic worship.',
  },
  {
    year: '632 CE (10 AH)',
    title: 'Farewell Pilgrimage & Sermon',
    arabic: 'حجة الوداع',
    summary: 'Delivered the universal Farewell Sermon affirming human equality, sanctity of life and property, and fidelity to the Quran and Sunnah.',
  },
];

export const HIJRI_MONTHS: HijriMonthInfo[] = [
  { number: 1, name: 'Muharram', arabic: 'مُحَرَّم', significance: 'Sacred month beginning the Hijri year; contains the Day of Ashura (10th).' },
  { number: 2, name: 'Safar', arabic: 'صَفَر', significance: 'Second lunar month; reminds believers to trust Allah rather than omens.' },
  { number: 3, name: 'Rabi al-Awwal', arabic: 'رَبِيع الأَوَّل', significance: 'Month of the birth and arrival of Prophet Muhammad (peace be upon him) in Madinah.' },
  { number: 4, name: 'Rabi al-Thani', arabic: 'رَبِيع الثَّانِي', significance: 'Fourth month of steady worship and community service.' },
  { number: 5, name: 'Jumada al-Ula', arabic: 'جُمَادَى الأُولَى', significance: 'Fifth lunar month historically associated with early winter rains.' },
  { number: 6, name: 'Jumada al-Akhirah', arabic: 'جُمَادَى الآخِرَة', significance: 'Sixth lunar month marking the midpoint of the Islamic calendar.' },
  { number: 7, name: 'Rajab', arabic: 'رَجَب', significance: 'Sacred month of spiritual preparation; commemorates Al-Isra wal-Mi’raj.' },
  { number: 8, name: 'Sha’ban', arabic: 'شَعْبَان', significance: 'Month of abundant voluntary fasting preceding Ramadan; 15th night of forgiveness.' },
  { number: 9, name: 'Ramadan', arabic: 'رَمَضَان', significance: 'Month of obligatory fasting, revelation of the Quran, and Laylat al-Qadr.' },
  { number: 10, name: 'Shawwal', arabic: 'شَوَّال', significance: 'Opens with Eid al-Fitr (1st) and recommended six days of fasting.' },
  { number: 11, name: 'Dhul-Qa’dah', arabic: 'ذُو القَعْدَة', significance: 'Sacred month of truce and preparation for pilgrimage.' },
  { number: 12, name: 'Dhul-Hijjah', arabic: 'ذُو الحِجَّة', significance: 'Sacred month of Hajj, Day of Arafah (9th), and Eid al-Adha (10th).' },
];

export const WUDU_STEPS: WuduStep[] = [
  {
    step: 1,
    title: 'Intention (Niyyah) & Bismillah',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah',
    instruction: 'Form a sincere intention in the heart to purify yourself for prayer and begin by saying Bismillah.',
  },
  {
    step: 2,
    title: 'Wash Both Hands (3x)',
    instruction: 'Wash both hands thoroughly up to the wrists, ensuring water reaches between the fingers.',
  },
  {
    step: 3,
    title: 'Rinse Mouth & Nose (3x)',
    instruction: 'Swish clean water in the mouth and gently sniff water into the nostrils and blow it out using the left hand.',
  },
  {
    step: 4,
    title: 'Wash the Face (3x)',
    instruction: 'Wash the entire face evenly from the hairline to the chin and from ear to ear.',
  },
  {
    step: 5,
    title: 'Wash Forearms to Elbows (3x)',
    instruction: 'Wash the right forearm including the elbow three times, followed by the left forearm including the elbow.',
  },
  {
    step: 6,
    title: 'Wipe the Head & Ears (1x)',
    instruction: 'Pass wet hands gently from the front hairline to the back of the head and back forward, then wipe the ears.',
  },
  {
    step: 7,
    title: 'Wash Both Feet to Ankles (3x)',
    arabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    transliteration: 'Ash-hadu an la ilaha illAllahu wahdahu la sharika lahu wa ash-hadu anna Muhammadan abduhu wa rasuluh',
    instruction: 'Wash the right foot up to and including the ankle three times, then the left foot, concluding with the Shahadah supplication.',
  },
];

export interface ScienceIslamEntry {
  id: string;
  discipline: 'Cosmology & Astronomy' | 'Embryology & Biology' | 'Earth & Ocean Sciences' | 'Epistemology & Method';
  title: string;
  verseRef: string;
  arabic: string;
  transliteration: string;
  english: string;
  scientificContext: string;
  reflectionNote: string;
}

export const SCIENCE_ISLAM_ENTRIES: ScienceIslamEntry[] = [
  {
    id: 'sci-expansion',
    discipline: 'Cosmology & Astronomy',
    title: 'The Expanding Cosmic Canopy',
    verseRef: 'Surah Adh-Dhariyat 51:47',
    arabic: 'وَالسَّمَاءَ بَنَيْنَاهَا بِأَيْدٍ وَإِنَّا لَمُوسِعُونَ',
    transliteration: 'Was-sama-a banaynaha bi-aydin wa inna lamusi-un',
    english: 'And the heaven We constructed with strength, and indeed, We are [its] expander.',
    scientificContext:
      'In 1929, Edwin Hubble demonstrated through redshift observations of distant galaxies that the universe is continuously expanding—echoing the active participle "lamusi-un" (continually expanding).',
    reflectionNote:
      'Classical lexicographers already noted the breadth of divine power here, while modern cosmology highlights its literal resonance with cosmic expansion.',
  },
  {
    id: 'sci-cosmic-origin',
    discipline: 'Cosmology & Astronomy',
    title: 'Unified Origin of Heavens & Earth',
    verseRef: 'Surah Al-Anbiya 21:30',
    arabic: 'أَوَلَمْ يَرَ الَّذِينَ كَفَرُوا أَنَّ السَّمَاوَاتِ وَالْأَرْضَ كَانَتَا رَتْقًا فَفَتَقْنَاهُمَا ۖ وَجَعَلْنَا مِنَ الْمَاءِ كُلَّ شَيْءٍ حَيٍّ',
    transliteration: 'Awalam yaral-ladhina kafaru annas-samawati wal-arda kanata ratqan fafataqnahuma, wa jaalna minal-ma-i kulla shay-in hayy',
    english: 'Have those who disbelieved not considered that the heavens and the earth were a joined entity, and We separated them and made from water every living thing?',
    scientificContext:
      'Pairs two foundational scientific realities in a single verse: the emergence of cosmic structure from an initial unified state (ratq/fatq) and the universal dependence of biological life on liquid water.',
    reflectionNote:
      'Every known cell relies on water as its universal solvent and metabolic medium.',
  },
  {
    id: 'sci-orbits',
    discipline: 'Cosmology & Astronomy',
    title: 'Celestial Bodies Swimming in Orbit',
    verseRef: 'Surah Al-Anbiya 21:33',
    arabic: 'وَهُوَ الَّذِي خَلَقَ اللَّيْلَ وَالنَّهَارَ وَالشَّمْسَ وَالْقَمَرَ ۖ كُلٌّ فِي فَلَكٍ يَسْبَحُونَ',
    transliteration: 'Wa huwal-ladhi khalaqal-layla wan-nahara wash-shamsa wal-qamar, kullun fi falakin yasbahun',
    english: 'And it is He who created the night and the day and the sun and the moon; all [heavenly bodies] in an orbit are swimming.',
    scientificContext:
      'Modern astrophysics confirms that not only Earth and the Moon orbit, but the Sun itself completes a galactic orbit around the Milky Way core at roughly 230 km/s.',
    reflectionNote:
      'The Arabic verb "yasbahun" conveys smooth, self-contained rotational and orbital motion through space.',
  },
  {
    id: 'sci-embryology',
    discipline: 'Embryology & Biology',
    title: 'Stages of Human Embryonic Development',
    verseRef: 'Surah Al-Mu’minun 23:12–14',
    arabic: 'ثُمَّ خَلَقْنَا النُّطْفَةَ عَلَقَةً فَخَلَقْنَا الْعَلَقَةَ مُضْغَةً فَخَلَقْنَا الْمُضْغَةَ عِظَامًا فَكَسَوْنَا الْعِظَامَ لَحْمًا',
    transliteration: 'Thumma khalaqnan-nutfata alaqatan fakhalaqnal-alaqata mudghatan fakhalaqnal-mudghata izaman fakasawnal-izama lahma',
    english: 'Then We made the sperm-drop into a clinging clot, and We made the clot into a lump [of flesh], and We made [from] the lump, bones, and We covered the bones with flesh.',
    scientificContext:
      'Describes sequential morphogenesis—implantation ("alaqah", that which clings), somite-segmented embryo ("mudghah", chewed-like form), cartilage/bone ossification, and muscular wrapping.',
    reflectionNote:
      'Highlights awe at human origins: every person begins from microscopic fragility yet receives dignity and consciousness.',
  },
  {
    id: 'sci-oceans',
    discipline: 'Earth & Ocean Sciences',
    title: 'Oceanic Haloclines & Deep-Sea Darkness',
    verseRef: 'Surah An-Nur 24:40 & Ar-Rahman 55:19–20',
    arabic: 'مَرَجَ الْبَحْرَيْنِ يَلْتَقِيَانِ ﴿١٩﴾ بَيْنَهُمَا بَرْزَخٌ لَّا يَبْغِيَانِ',
    transliteration: 'Marajal-bahrayni yaltaqiyan, baynahuma barzakhun la yabghiyan',
    english: 'He released the two seas, meeting [side by side]; between them is a barrier [so] neither of them transgresses.',
    scientificContext:
      'Oceanography documents distinct water masses separated by salinity, temperature, and density gradients (pycnoclines/haloclines), as well as aphotic deep-sea internal waves below 200m where sunlight cannot penetrate.',
    reflectionNote:
      'Surah An-Nur 24:40 vividly depicts layered darkness beneath internal deep ocean waves—phenomena invisible without modern submersibles.',
  },
  {
    id: 'sci-iron',
    discipline: 'Earth & Ocean Sciences',
    title: 'Extraterrestrial Origins of Iron',
    verseRef: 'Surah Al-Hadid 57:25',
    arabic: 'وَأَنزَلْنَا الْحَدِيدَ فِيهِ بَأْسٌ شَدِيدٌ وَمَنَافِعُ لِلنَّاسِ',
    transliteration: 'Wa anzalnal-hadida fihi ba-sun shadidun wa manafiu lin-nas',
    english: 'And We sent down iron, wherein is great military might and benefits for the people.',
    scientificContext:
      'Nuclear astrophysics establishes that Earth could not fuse iron on its own; heavy iron nuclei formed in massive dying stars and supernovae before seeding the early solar nebula.',
    reflectionNote:
      'Connects cosmic nucleosynthesis with human civilization, medicine (hemoglobin), and structural engineering.',
  },
  {
    id: 'sci-observation',
    discipline: 'Epistemology & Method',
    title: 'The Empirical Mandate to Observe Creation',
    verseRef: 'Surah Al-Imran 3:190 & Fussilat 41:53',
    arabic: 'إِنَّ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ وَاخْتِلَافِ اللَّيْلِ وَالنَّهَارِ لَآيَاتٍ لِّأُولِي الْأَلْبَابِ',
    transliteration: 'Inna fi khalqis-samawati wal-ardi wakhtilafil-layli wan-nahari la-ayatin li-ulil-albab',
    english: 'Indeed, in the creation of the heavens and the earth and the alternation of the night and the day are signs for those of understanding.',
    scientificContext:
      'Unlike conflict narratives between faith and reason, the Quran calls natural phenomena "Ayat" (signs)—treating investigation of nature as a form of gratitude and intellectual worship.',
    reflectionNote:
      'This worldview catalyzed centuries of astronomical observatories, hospitals, and mathematical libraries across the Muslim world.',
  },
];

export interface GoldenAgeScholar {
  name: string;
  arabicName: string;
  era: string;
  field: string;
  landmarkWork: string;
  contribution: string;
}

export const ISLAMIC_GOLDEN_AGE_SCHOLARS: GoldenAgeScholar[] = [
  {
    name: 'Ibn al-Haytham (Alhazen)',
    arabicName: 'ابن الهيثم',
    era: '965–1040 CE · Basra & Cairo',
    field: 'Optics & Experimental Scientific Method',
    landmarkWork: 'Kitab al-Manazir (Book of Optics)',
    contribution:
      'Proved that vision occurs when light reflects off objects into the eye rather than beams leaving the eye, and pioneered controlled empirical experimentation ("i’tibar") with the camera obscura.',
  },
  {
    name: 'Muhammad ibn Musa al-Khwarizmi',
    arabicName: 'الخوارزمي',
    era: 'c. 780–850 CE · Baghdad (Bayt al-Hikmah)',
    field: 'Algebra & Algorithms',
    landmarkWork: 'Al-Kitab al-Mukhtasar fi Hisab al-Jabr wal-Muqabalah',
    contribution:
      'Established algebra as an independent mathematical discipline ("al-jabr") and introduced systematic Hindu-Arabic positional numerals whose Latinized name gave the world the word "algorithm".',
  },
  {
    name: 'Ibn Sina (Avicenna)',
    arabicName: 'ابن سينا',
    era: '980–1037 CE · Bukhara & Isfahan',
    field: 'Medicine & Philosophy of Science',
    landmarkWork: 'Al-Qanun fi al-Tibb (The Canon of Medicine)',
    contribution:
      'Authored a five-volume medical encyclopedia used across Baghdad and European universities for centuries, introducing quarantine protocols and clinical trials for pharmacology.',
  },
  {
    name: 'Abu Rayhan al-Biruni',
    arabicName: 'البيروني',
    era: '973–1048 CE · Khwarazm & Ghazna',
    field: 'Geodesy, Astronomy & Physics',
    landmarkWork: 'Al-Qanun al-Mas’udi',
    contribution:
      'Calculated Earth’s radius from a mountain peak using trigonometry to within roughly 1% of modern measurements, and measured specific gravities of minerals with remarkable accuracy.',
  },
  {
    name: 'Fatima al-Fihri',
    arabicName: 'فاطمة الفهرية',
    era: 'c. 800–880 CE · Fez, Morocco',
    field: 'Higher Education & Scholarship',
    landmarkWork: 'Al-Qarawiyyin Mosque-University (859 CE)',
    contribution:
      'Used her family inheritance to establish Al-Qarawiyyin, recognized by UNESCO as the oldest continually operating degree-granting institution of higher learning.',
  },
  {
    name: 'Badi al-Zaman al-Jazari',
    arabicName: 'الجزري',
    era: '1136–1206 CE · Diyarbakir',
    field: 'Mechanical Engineering & Automation',
    landmarkWork: 'Book of Knowledge of Ingenious Mechanical Devices',
    contribution:
      'Invented the crankshaft-connecting rod mechanism, camshaft water pumps, and programmable musical automata—core ancestors of modern mechanical engineering.',
  },
];

export interface SalahRakaatRow {
  prayer: string;
  arabic: string;
  beforeSunnah: string;
  fard: string;
  afterSunnah: string;
  witrNote: string;
}

export const SALAH_RAKAAT_GUIDE: SalahRakaatRow[] = [
  {
    prayer: 'Fajr (Dawn)',
    arabic: 'الفجر',
    beforeSunnah: '2 Sunnah Mu’akkadah',
    fard: '2 Fard',
    afterSunnah: '—',
    witrNote: 'Recited aloud in congregation',
  },
  {
    prayer: 'Dhuhr (Noon)',
    arabic: 'الظهر',
    beforeSunnah: '4 Sunnah Mu’akkadah',
    fard: '4 Fard',
    afterSunnah: '2 Sunnah Mu’akkadah (+2 Nafl)',
    witrNote: 'Silent recitation',
  },
  {
    prayer: 'Asr (Afternoon)',
    arabic: 'العصر',
    beforeSunnah: '4 Ghayr Mu’akkadah (Optional)',
    fard: '4 Fard',
    afterSunnah: '—',
    witrNote: 'Silent recitation',
  },
  {
    prayer: 'Maghrib (Sunset)',
    arabic: 'المغرب',
    beforeSunnah: '—',
    fard: '3 Fard',
    afterSunnah: '2 Sunnah Mu’akkadah',
    witrNote: 'First 2 Fard aloud, 3rd silent',
  },
  {
    prayer: 'Isha (Night)',
    arabic: 'العشاء',
    beforeSunnah: '4 Ghayr Mu’akkadah (Optional)',
    fard: '4 Fard',
    afterSunnah: '2 Sunnah Mu’akkadah',
    witrNote: '+ 1 or 3 Witr (Wajib/Sunnah)',
  },
  {
    prayer: 'Jumu’ah (Friday)',
    arabic: 'الجمعة',
    beforeSunnah: '4 Sunnah (or 2 Tahiyyat)',
    fard: '2 Fard (After Khutbah)',
    afterSunnah: '4 Sunnah (2+2)',
    witrNote: 'Replaces Dhuhr on Friday',
  },
];

export const JUMUAH_SUNNAHS = [
  'Perform Ghusl (full ritual bath) and wear clean, dignified attire.',
  'Apply pleasant non-intoxicating fragrance (Itr) and use Siwak/toothbrush.',
  'Read Surah Al-Kahf (Surah 18) between Thursday sunset and Friday sunset.',
  'Walk calmly and early to the mosque without stepping over seated worshippers.',
  'Listen attentively in stillness during the Imam’s Khutbah.',
  'Send abundant Salawat (blessings) upon Prophet Muhammad (peace be upon him) and make Dua during the accepted hour before Maghrib.',
];

export interface AdhkarEntry {
  id: string;
  time: 'Morning & Evening';
  title: string;
  arabic: string;
  transliteration: string;
  english: string;
  repetition: string;
  source: string;
}

export const MORNING_EVENING_ADHKAR: AdhkarEntry[] = [
  {
    id: 'adhkar-sayyid',
    time: 'Morning & Evening',
    title: 'Sayyid al-Istighfar (Master Supplication for Forgiveness)',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ',
    transliteration: 'Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana abduka, wa ana ala ahdika wa wadika mastatatu...',
    english: 'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can.',
    repetition: '1x Morning & Evening',
    source: 'Sahih al-Bukhari 6306',
  },
  {
    id: 'adhkar-hasbunallah',
    time: 'Morning & Evening',
    title: 'Sufficiency & Trust in Allah',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    transliteration: 'HasbiyAllahu la ilaha illa Huwa, alayhi tawakkaltu, wa Huwa Rabbul-Arshil-Azim',
    english: 'Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.',
    repetition: '7x Morning & Evening',
    source: 'Surah At-Tawbah 9:129 · Sunan Abi Dawud 5081',
  },
  {
    id: 'adhkar-protection',
    time: 'Morning & Evening',
    title: 'Protection Against Harm',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismillahil-ladhi la yadurru ma-asmihi shay-un fil-ardi wa la fis-sama-i wa Huwas-Samiul-Alim',
    english: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
    repetition: '3x Morning & Evening',
    source: 'Jami at-Tirmidhi 3388',
  },
  {
    id: 'adhkar-gratitude',
    time: 'Morning & Evening',
    title: 'Affirmation of Faith & Gratitude',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    transliteration: 'Raditu billahi Rabba, wa bil-Islami dina, wa bi-Muhammadin (sallAllahu alayhi wa sallam) Nabiyya',
    english: 'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace be upon him) as my Prophet.',
    repetition: '3x Morning & Evening',
    source: 'Sunan Abi Dawud 5072',
  },
];


