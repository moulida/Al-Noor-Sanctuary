import { useState } from 'react';
import { Atom, Volume2, Square, MessageSquare, BookOpen } from 'lucide-react';
import {
  SCIENCE_ISLAM_ENTRIES,
  ISLAMIC_GOLDEN_AGE_SCHOLARS,
  ScienceIslamEntry,
} from '../data/islamicData';
import {
  playArabicPronunciation,
  stopActivePronunciation,
} from '../utils/pronunciationAudio';

interface ScienceAndIslamSectionProps {
  onAskDinAi: (prompt: string) => void;
}

const DISCIPLINES: Array<'All' | ScienceIslamEntry['discipline']> = [
  'All',
  'Cosmology & Astronomy',
  'Embryology & Biology',
  'Earth & Ocean Sciences',
  'Epistemology & Method',
];

export function ScienceAndIslamSection({ onAskDinAi }: ScienceAndIslamSectionProps) {
  const [selectedDiscipline, setSelectedDiscipline] = useState<
    'All' | ScienceIslamEntry['discipline']
  >('All');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const filteredEntries = SCIENCE_ISLAM_ENTRIES.filter(
    (entry) => selectedDiscipline === 'All' || entry.discipline === selectedDiscipline
  );

  async function handleListen(entry: ScienceIslamEntry) {
    setAudioError(null);
    if (playingId === entry.id) {
      stopActivePronunciation();
      setPlayingId(null);
      return;
    }

    try {
      setLoadingId(entry.id);
      setPlayingId(null);
      await playArabicPronunciation(entry.arabic, 0.95, () => setPlayingId(null));
      setPlayingId(entry.id);
    } catch (err) {
      setAudioError(
        err instanceof Error ? err.message : 'Unable to synthesize Arabic verse audio.'
      );
      setPlayingId(null);
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <section
      id="science-islam"
      className="py-20 border-t border-[#E4DFD5] bg-[#FAF8F4]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E4DFD5]">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#57534E] mb-3">
              Science &amp; Revelation · Signs in the Cosmos (Ayat al-Kawn)
            </p>
            <h2 className="text-3xl lg:text-5xl font-serif font-semibold text-[#1C1917] tracking-tight">
              The Harmony Between Science &amp; Islam
            </h2>
          </div>
          <p className="text-sm lg:text-base text-[#57534E] max-w-md leading-relaxed">
            Explore how the Noble Quran invites empirical observation of nature alongside the pioneers of the Islamic Golden Age who shaped modern optics, algebra, medicine, and astronomy.
          </p>
        </div>

        {/* Discipline Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-6 border-b border-[#E4DFD5]">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {DISCIPLINES.map((disc) => {
              const active = disc === selectedDiscipline;
              return (
                <button
                  key={disc}
                  type="button"
                  onClick={() => setSelectedDiscipline(disc)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-[#FAF8F4]'
                      : 'bg-[#F2EFE9] text-[#44403C] hover:bg-[#E7E2D8]'
                  }`}
                >
                  {disc}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#57534E]">
            Showing {filteredEntries.length} Quranic Reflections · 6 Historical Pioneers
          </span>
        </div>

        {audioError && (
          <p className="mt-4 text-xs text-[#9A3412] bg-[#9A3412]/10 px-4 py-2.5 rounded">
            {audioError}
          </p>
        )}

        {/* Quran & Science Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-8">
          {filteredEntries.map((entry) => (
            <article
              key={entry.id}
              className="bg-white border border-[#E4DFD5] p-6 lg:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EBE6DF]">
                  <div>
                    <p className="text-xs text-[#9A6B2F] font-medium">
                      {entry.discipline} · {entry.verseRef}
                    </p>
                    <h3 className="text-2xl font-serif font-semibold text-[#1C1917] mt-1">
                      {entry.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleListen(entry)}
                    disabled={loadingId === entry.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      playingId === entry.id
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'border-[#E4DFD5] text-[#44403C] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    {playingId === entry.id ? (
                      <>
                        <Square className="w-3 h-3" />
                        Stop
                      </>
                    ) : loadingId === entry.id ? (
                      'Loading...'
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen Arabic
                      </>
                    )}
                  </button>
                </div>

                <p
                  className="font-arabic text-2xl lg:text-3xl text-[#1C1917] text-right py-5 leading-[2.15]"
                  lang="ar"
                  dir="rtl"
                >
                  {entry.arabic}
                </p>

                <p className="text-xs font-serif italic text-[#78350F] leading-relaxed">
                  {entry.transliteration}
                </p>

                <p className="text-base text-[#1C1917] leading-relaxed mt-2">
                  “{entry.english}”
                </p>

                <div className="mt-5 p-4 bg-[#FAF8F4] border border-[#EBE6DF] space-y-2">
                  <p className="text-xs uppercase tracking-widest text-[#14532D] font-medium">
                    Scientific Context
                  </p>
                  <p className="text-sm text-[#292524] leading-relaxed">
                    {entry.scientificContext}
                  </p>
                  <p className="text-xs text-[#57534E] leading-relaxed pt-1 border-t border-[#EBE6DF]">
                    {entry.reflectionNote}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-5 mt-6 border-t border-[#EBE6DF]">
                <span className="text-xs text-[#57534E]">{entry.verseRef}</span>
                <button
                  type="button"
                  onClick={() =>
                    onAskDinAi(
                      `Discuss the relationship between ${entry.verseRef} ("${entry.english}") and ${entry.discipline}, including balanced classical Tafsir context and historical Islamic scholarship.`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#14532D] border border-[#14532D]/30 hover:bg-[#14532D]/10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Explore with Din AI
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Golden Age Pioneers Archive */}
        <div className="mt-14 pt-12 border-t border-[#E4DFD5]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8">
            <div>
              <p className="text-xs tracking-widest uppercase text-[#9A6B2F] font-medium mb-2">
                Bayt al-Hikmah &amp; Beyond · Heritage of Inquiry
              </p>
              <h3 className="text-2xl lg:text-3xl font-serif font-semibold text-[#1C1917]">
                Muslim Scientists &amp; Pioneers of the Scientific Method
              </h3>
            </div>
            <p className="text-xs text-[#57534E] max-w-md leading-relaxed">
              Guided by the Quranic command “Iqra” (Read) and “Do they not reflect?”, Muslim polymaths united empirical experimentation with ethical devotion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ISLAMIC_GOLDEN_AGE_SCHOLARS.map((scholar) => (
              <div
                key={scholar.name}
                className="bg-white border border-[#E4DFD5] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#EBE6DF]">
                    <div>
                      <p className="text-xs text-[#9A6B2F]">{scholar.era}</p>
                      <h4 className="text-xl font-serif font-semibold text-[#1C1917] mt-0.5">
                        {scholar.name}
                      </h4>
                    </div>
                    <span className="font-arabic text-xl text-[#14532D] shrink-0" lang="ar">
                      {scholar.arabicName}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#14532D] mt-3">
                    {scholar.field}
                  </p>
                  <p className="text-sm text-[#57534E] leading-relaxed mt-2">
                    {scholar.contribution}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#EBE6DF] flex items-center justify-between gap-2">
                  <span className="text-xs text-[#78350F] italic truncate">
                    {scholar.landmarkWork}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onAskDinAi(
                        `Tell me about the scientific contributions and faith-inspired work of ${scholar.name}, especially ${scholar.landmarkWork}.`
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Atom className="w-3.5 h-3.5" />
                    Ask Din AI
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-5 bg-[#F4F1EA] border border-[#E4DFD5] flex items-start gap-3">
            <BookOpen className="w-4 h-4 text-[#14532D] mt-0.5 shrink-0" />
            <p className="text-xs text-[#57534E] leading-relaxed">
              Scholarly Principle: The Quran is a Book of spiritual guidance and cosmic signs (Kitab Hidayah wa Ayat), not a static textbook of changing scientific hypotheses. Reflecting on natural harmonies deepens awe of the Creator while honoring honest, rigorous scientific inquiry.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
