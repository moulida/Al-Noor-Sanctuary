import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  FileText,
  Download,
  Bookmark,
  Copy,
  Check,
  Search,
  MessageSquare,
  Volume2,
  Play,
  Square,
} from 'lucide-react';
import {
  QURAN_MUSHAF_IMAGE,
  QURAN_RECITERS,
  SURAH_LIST,
} from '../data/islamicData';

interface AyahItem {
  numberInSurah: number;
  arabic: string;
  transliteration: string;
  english: string;
}

interface SurahContent {
  number: number;
  arabicName: string;
  englishName: string;
  englishTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: AyahItem[];
}

interface QuranReaderSectionProps {
  onAskDinAi: (prompt: string) => void;
}

export function QuranReaderSection({ onAskDinAi }: QuranReaderSectionProps) {
  const [activeTab, setActiveTab] = useState<'mushaf' | 'pdf'>('mushaf');
  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [pdfMode, setPdfMode] = useState<'single' | 'compendium'>('single');
  const [surahSearch, setSurahSearch] = useState<string>('');
  const [surahData, setSurahData] = useState<SurahContent | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showTranslit, setShowTranslit] = useState<boolean>(true);
  const [showEnglish, setShowEnglish] = useState<boolean>(true);
  const [arabicScale, setArabicScale] = useState<'md' | 'lg' | 'xl'>('lg');
  const [copiedVerse, setCopiedVerse] = useState<string | null>(null);
  const [playingVerse, setPlayingVerse] = useState<number | null>(null);
  const [selectedQariId, setSelectedQariId] = useState<string>(QURAN_RECITERS[0].id);
  const [autoAdvanceAyah, setAutoAdvanceAyah] = useState<boolean>(false);
  const [mushafImgFailed, setMushafImgFailed] = useState<boolean>(false);
  const ayahAudioRef = useRef<HTMLAudioElement | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('alnoor_quran_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`/api/quran/surah/${selectedSurah}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load Surah');
        return json as SurahContent;
      })
      .then((data) => {
        if (!cancelled) setSurahData(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to fetch Surah text.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSurah]);

  function toggleBookmark(key: string) {
    setBookmarks((prev) => {
      const updated = prev.includes(key)
        ? prev.filter((item) => item !== key)
        : [...prev, key];
      try {
        localStorage.setItem('alnoor_quran_bookmarks', JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }

  function handleCopyAyah(ayah: AyahItem) {
    const key = `${selectedSurah}:${ayah.numberInSurah}`;
    const text = `Surah ${surahData?.englishName} (${key})\n${ayah.arabic}\n${ayah.english}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedVerse(key);
      setTimeout(() => setCopiedVerse(null), 2000);
    });
  }

  function stopQariVerseAudio() {
    const audio = ayahAudioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setPlayingVerse(null);
    setAutoAdvanceAyah(false);
  }

  function playQariAyah(ayahNumber: number, sequential: boolean = false) {
    const audio = ayahAudioRef.current;
    if (!audio) return;

    if (playingVerse === ayahNumber && !sequential) {
      stopQariVerseAudio();
      return;
    }

    setAutoAdvanceAyah(sequential);
    setPlayingVerse(ayahNumber);
    audio.src = `/api/audio/ayah/${selectedQariId}/${selectedSurah}/${ayahNumber}`;
    audio.play().catch(() => {
      setPlayingVerse(null);
      setAutoAdvanceAyah(false);
    });
  }

  const pdfSrc =
    pdfMode === 'compendium'
      ? '/api/quran/pdf?surah=compendium'
      : `/api/quran/pdf?surah=${selectedSurah}`;
  const pdfDownloadHref =
    pdfMode === 'compendium'
      ? '/api/quran/pdf?surah=compendium&download=1'
      : `/api/quran/pdf?surah=${selectedSurah}&download=1`;

  const filteredSurahs = SURAH_LIST.filter((s) => {
    const q = surahSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.englishName.toLowerCase().includes(q) ||
      s.englishTranslation.toLowerCase().includes(q) ||
      String(s.number) === q
    );
  });

  const arabicSizeClass =
    arabicScale === 'xl'
      ? 'text-3xl lg:text-4xl'
      : arabicScale === 'lg'
        ? 'text-2xl lg:text-3xl'
        : 'text-xl lg:text-2xl';

  return (
    <section
      id="quran"
      className="py-20 border-t border-[#E4DFD5] bg-[#FAF8F4]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Section Header + Editorial Mushaf Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#E4DFD5] items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-xs tracking-widest uppercase text-[#57534E] mb-3">
                Section III · The Noble Quran &amp; Printable PDF Archive
              </p>
              <h2 className="text-3xl lg:text-5xl font-serif font-semibold text-[#1C1917] tracking-tight">
                Read the Mushaf Online or View &amp; Download the Quran PDF
              </h2>
              <p className="text-sm lg:text-base text-[#57534E] leading-relaxed mt-4 max-w-2xl">
                Study every Surah in Uthmani Arabic script with phonetic transliteration and Saheeh International translation, or switch to the embedded PDF viewer to read and download clean study editions directly from this sanctuary.
              </p>
            </div>

            {/* Workspace Mode Tabs + Quick PDF Download */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-8">
              <div className="inline-flex items-center gap-1 p-1 bg-[#EFECE6] rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab('mushaf')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'mushaf'
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Online Mushaf Reader
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('pdf')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'pdf'
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Quran PDF Reader &amp; Download
                </button>
              </div>

              <a
                href="/api/quran/pdf?surah=compendium&download=1"
                download="Holy-Quran-Essential-Compendium-Al-Noor.pdf"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download Essential Quran PDF
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[220px] border border-[#E4DFD5] bg-[#EFECE6] overflow-hidden">
              {!mushafImgFailed ? (
                <img
                  src={QURAN_MUSHAF_IMAGE}
                  alt="Open illuminated Holy Quran manuscript on a hand-carved walnut rahle stand"
                  referrerPolicy="no-referrer"
                  onError={() => setMushafImgFailed(true)}
                  className="w-full h-full object-cover aspect-[4/3] lg:aspect-auto"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <p className="font-arabic text-3xl text-[#14532D]">الْقُرْآنُ الْكَرِيمُ</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Quran Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10 items-start">
          {/* Sidebar: Surah Navigator */}
          <aside className="lg:col-span-4 bg-white border border-[#E4DFD5]">
            <div className="p-4 border-b border-[#E4DFD5] flex items-center gap-2">
              <Search className="w-4 h-4 text-[#57534E] shrink-0" />
              <input
                type="text"
                value={surahSearch}
                onChange={(e) => setSurahSearch(e.target.value)}
                placeholder="Jump to Surah (1–114)..."
                className="w-full text-sm bg-transparent text-[#1C1917] placeholder:text-[#78716C] focus:outline-none"
              />
            </div>

            {bookmarks.length > 0 && (
              <div className="px-4 py-2.5 border-b border-[#E4DFD5] bg-[#FAF8F4] flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#9A6B2F] font-medium">
                  Bookmarks ({bookmarks.length}):
                </span>
                {bookmarks.slice(0, 8).map((bk) => {
                  const [sStr] = bk.split(':');
                  const sNum = Number(sStr) || 1;
                  return (
                    <button
                      key={bk}
                      type="button"
                      onClick={() => {
                        setActiveTab('mushaf');
                        setSelectedSurah(sNum);
                      }}
                      className="text-xs font-mono text-[#14532D] hover:underline cursor-pointer"
                    >
                      {bk}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="max-h-[560px] overflow-y-auto divide-y divide-[#EBE6DF]">
              {filteredSurahs.map((s) => {
                const active = s.number === selectedSurah;
                return (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => {
                      setSelectedSurah(s.number);
                      setPdfMode('single');
                    }}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active ? 'bg-[#14532D]/10' : 'hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono tabular-nums text-xs text-[#57534E] w-6 shrink-0">
                        {s.number}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1C1917] truncate">
                          {s.englishName}
                        </p>
                        <p className="text-xs text-[#78716C] truncate">
                          {s.englishTranslation} · {s.ayahCount}v
                        </p>
                      </div>
                    </div>
                    <span className="font-arabic text-base text-[#1C1917] shrink-0" lang="ar">
                      {s.arabicName}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Pane: Mushaf Reader OR Embedded PDF Reader */}
          <div className="lg:col-span-8">
            {activeTab === 'mushaf' ? (
              <div className="bg-white border border-[#E4DFD5] p-6 lg:p-8">
                {/* Reader Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EBE6DF]">
                  <div>
                    <p className="text-xs text-[#57534E]">
                      Surah {selectedSurah} · {surahData?.revelationType ?? 'Meccan'} ·{' '}
                      {surahData?.numberOfAyahs ?? ''} Verses
                    </p>
                    <h3 className="text-2xl lg:text-3xl font-serif font-semibold text-[#1C1917] mt-1">
                      {surahData?.englishName ?? 'Loading...'}{' '}
                      <span className="font-arabic text-2xl text-[#14532D] mr-2" lang="ar">
                        {surahData?.arabicName}
                      </span>
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Select copyright-free Qari for verse pronunciation"
                      value={selectedQariId}
                      onChange={(e) => {
                        stopQariVerseAudio();
                        setSelectedQariId(e.target.value);
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] rounded max-w-[200px]"
                    >
                      {QURAN_RECITERS.map((r) => (
                        <option key={r.id} value={r.id}>
                          Qari: {r.name.replace('Sheikh ', '')}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        if (autoAdvanceAyah && playingVerse !== null) {
                          stopQariVerseAudio();
                        } else if (surahData?.ayahs?.[0]) {
                          playQariAyah(surahData.ayahs[0].numberInSurah, true);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        autoAdvanceAyah && playingVerse !== null
                          ? 'bg-[#9A3412] text-white'
                          : 'bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534]'
                      }`}
                    >
                      {autoAdvanceAyah && playingVerse !== null ? (
                        <>
                          <Square className="w-3 h-3" />
                          Stop Reciting
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          Recite All Ayahs
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowTranslit((v) => !v)}
                      className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        showTranslit
                          ? 'border-[#14532D] text-[#14532D] bg-[#14532D]/5'
                          : 'border-[#E4DFD5] text-[#57534E]'
                      }`}
                    >
                      Pronunciation
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEnglish((v) => !v)}
                      className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        showEnglish
                          ? 'border-[#14532D] text-[#14532D] bg-[#14532D]/5'
                          : 'border-[#E4DFD5] text-[#57534E]'
                      }`}
                    >
                      English
                    </button>
                    <div className="inline-flex items-center border border-[#E4DFD5] rounded overflow-hidden">
                      {(['md', 'lg', 'xl'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setArabicScale(sz)}
                          className={`px-2.5 py-1.5 text-xs uppercase cursor-pointer ${
                            arabicScale === sz
                              ? 'bg-[#1C1917] text-[#FAF8F4]'
                              : 'text-[#57534E] hover:bg-[#FAF8F4]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                    <a
                      href={`/api/quran/pdf?surah=${selectedSurah}&download=1`}
                      download
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F2EFE9] text-[#1C1917] hover:bg-[#E7E2D8] rounded transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Surah PDF
                    </a>
                  </div>
                </div>

                <audio
                  ref={ayahAudioRef}
                  onEnded={() => {
                    if (autoAdvanceAyah && surahData && playingVerse !== null) {
                      const next = surahData.ayahs.find(
                        (a) => a.numberInSurah === playingVerse + 1
                      );
                      if (next) {
                        playQariAyah(next.numberInSurah, true);
                        return;
                      }
                    }
                    setPlayingVerse(null);
                    setAutoAdvanceAyah(false);
                  }}
                  onError={() => {
                    setPlayingVerse(null);
                    setAutoAdvanceAyah(false);
                  }}
                />

                {/* Bismillah */}
                {selectedSurah !== 9 && selectedSurah !== 1 && (
                  <div className="py-6 text-center border-b border-[#EBE6DF]">
                    <p className="font-arabic text-2xl lg:text-3xl text-[#14532D]" lang="ar" dir="rtl">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                  </div>
                )}

                {loading ? (
                  <div className="py-16 text-center text-sm text-[#57534E]">
                    Loading Uthmani script &amp; translation for Surah {selectedSurah}...
                  </div>
                ) : error ? (
                  <div className="py-12 text-center text-sm text-[#9A3412]">{error}</div>
                ) : (
                  <div className="divide-y divide-[#EBE6DF] max-h-[540px] overflow-y-auto pr-1">
                    {surahData?.ayahs.map((ayah) => {
                      const verseKey = `${selectedSurah}:${ayah.numberInSurah}`;
                      const isBookmarked = bookmarks.includes(verseKey);
                      return (
                        <div key={ayah.numberInSurah} className="py-6">
                          <div className="flex items-center justify-between gap-4 mb-4">
                            <span className="font-mono tabular-nums text-xs text-[#14532D] font-medium">
                              {verseKey}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => playQariAyah(ayah.numberInSurah, false)}
                                title="Play copyright-free Qari recitation of this verse"
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                  playingVerse === ayah.numberInSurah
                                    ? 'bg-[#14532D] text-white'
                                    : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EFE9]'
                                }`}
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                {playingVerse === ayah.numberInSurah ? 'Stop' : 'Qari'}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleBookmark(verseKey)}
                                title="Bookmark verse"
                                className={`p-1.5 rounded transition-colors cursor-pointer ${
                                  isBookmarked
                                    ? 'text-[#9A6B2F] bg-[#9A6B2F]/10'
                                    : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EFE9]'
                                }`}
                              >
                                <Bookmark className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyAyah(ayah)}
                                title="Copy verse"
                                className="p-1.5 rounded text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
                              >
                                {copiedVerse === verseKey ? (
                                  <Check className="w-3.5 h-3.5 text-[#14532D]" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onAskDinAi(
                                    `Explain the tafsir (meaning and context) of Surah ${surahData.englishName} Ayah ${ayah.numberInSurah} (${verseKey}): "${ayah.english}"`
                                  )
                                }
                                title="Ask Din AI about this verse"
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-[#14532D] hover:bg-[#14532D]/10 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <MessageSquare className="w-3 h-3" />
                                Tafsir
                              </button>
                            </div>
                          </div>

                          <p
                            className={`font-arabic ${arabicSizeClass} text-[#1C1917] text-right leading-[2.25]`}
                            lang="ar"
                            dir="rtl"
                          >
                            {ayah.arabic}
                          </p>

                          {showTranslit && ayah.transliteration && (
                            <p className="text-sm font-serif italic text-[#78350F] mt-3 leading-relaxed">
                              {ayah.transliteration}
                            </p>
                          )}

                          {showEnglish && (
                            <p className="text-base text-[#292524] mt-2 leading-relaxed max-w-prose">
                              {ayah.english}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              /* Embedded PDF Reader & Direct Downloader */
              <div className="bg-white border border-[#E4DFD5] p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EBE6DF]">
                  <div>
                    <p className="text-xs text-[#57534E]">
                      Inline PDF Reader · Direct Download Enabled
                    </p>
                    <h3 className="text-2xl font-serif font-semibold text-[#1C1917] mt-1">
                      {pdfMode === 'compendium'
                        ? 'Essential Surahs Compendium PDF'
                        : `Surah ${selectedSurah}. ${surahData?.englishName ?? ''} — Study PDF`}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPdfMode('single')}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        pdfMode === 'single'
                          ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]'
                          : 'border-[#E4DFD5] text-[#57534E]'
                      }`}
                    >
                      Current Surah ({selectedSurah})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPdfMode('compendium')}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        pdfMode === 'compendium'
                          ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]'
                          : 'border-[#E4DFD5] text-[#57534E]'
                      }`}
                    >
                      Essential Compendium (10 Surahs)
                    </button>
                    <a
                      href={pdfDownloadHref}
                      download
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PDF
                    </a>
                  </div>
                </div>

                <div className="mt-5">
                  <iframe
                    src={pdfSrc}
                    title="Holy Quran Study PDF Viewer"
                    className="w-full h-[560px] border border-[#E4DFD5] bg-[#FAF8F4]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
