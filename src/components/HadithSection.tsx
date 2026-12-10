import { useState } from 'react';
import { Volume2, Square, Search, Copy, Check, MessageSquare } from 'lucide-react';
import { HADITH_COLLECTION, HadithItem } from '../data/islamicData';
import {
  playArabicPronunciation,
  stopActivePronunciation,
} from '../utils/pronunciationAudio';

interface HadithSectionProps {
  onAskDinAi: (prompt: string) => void;
}

const CATEGORIES: Array<'All' | HadithItem['category']> = [
  'All',
  'Intentions & Faith',
  'Character & Mercy',
  'Prayer & Worship',
  'Knowledge',
  'Charity',
  'Patience',
];

export function HadithSection({ onAskDinAi }: HadithSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | HadithItem['category']>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const filteredHadiths = HADITH_COLLECTION.filter((h) => {
    const matchesCategory = selectedCategory === 'All' || h.category === selectedCategory;
    if (!matchesCategory) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      h.english.toLowerCase().includes(q) ||
      h.transliteration.toLowerCase().includes(q) ||
      h.narrator.toLowerCase().includes(q) ||
      h.source.toLowerCase().includes(q)
    );
  });

  async function handleListen(hadith: HadithItem) {
    setAudioError(null);
    if (playingId === hadith.id) {
      stopActivePronunciation();
      setPlayingId(null);
      return;
    }

    try {
      setLoadingId(hadith.id);
      setPlayingId(null);
      await playArabicPronunciation(hadith.arabic, 0.95, () => setPlayingId(null));
      setPlayingId(hadith.id);
    } catch (err) {
      setAudioError(
        err instanceof Error ? err.message : 'Unable to play Hadith pronunciation.'
      );
      setPlayingId(null);
    } finally {
      setLoadingId(null);
    }
  }

  function handleCopy(hadith: HadithItem) {
    const text = `${hadith.arabic}\n\n${hadith.transliteration}\n\n"${hadith.english}"\n— Narrated by ${hadith.narrator} (${hadith.source})`;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(hadith.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }

  return (
    <section
      id="hadith"
      className="py-20 border-t border-[#E4DFD5] bg-[#FAF8F4]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E4DFD5]">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#57534E] mb-3">
              Prophetic Traditions · Sahih Al-Bukhari &amp; Sahih Muslim
            </p>
            <h2 className="text-3xl lg:text-5xl font-serif font-semibold text-[#1C1917] tracking-tight">
              Authenticated Hadith &amp; Prophetic Wisdom
            </h2>
          </div>
          <p className="text-sm lg:text-base text-[#57534E] max-w-md leading-relaxed">
            Read verified prophetic narrations in classical Arabic and English with phonetic pronunciation, narrator chains, and scholarly commentary via Din AI.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 py-6 border-b border-[#E4DFD5]">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {CATEGORIES.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-[#FAF8F4]'
                      : 'bg-[#F2EFE9] text-[#44403C] hover:bg-[#E7E2D8]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#E4DFD5] px-3.5 py-2 min-w-[260px]">
            <Search className="w-4 h-4 text-[#57534E] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Hadith, narrator, or book..."
              className="w-full text-sm bg-transparent text-[#1C1917] placeholder:text-[#78716C] focus:outline-none"
            />
          </div>
        </div>

        {audioError && (
          <p className="mt-4 text-xs text-[#9A3412] bg-[#9A3412]/10 px-4 py-2.5 rounded">
            {audioError}
          </p>
        )}

        {/* Hadith Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-8">
          {filteredHadiths.map((h) => (
            <article
              key={h.id}
              className="bg-white border border-[#E4DFD5] p-6 lg:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EBE6DF]">
                  <span className="text-xs text-[#9A6B2F] font-medium">
                    {h.category} · {h.narrator}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleListen(h)}
                    disabled={loadingId === h.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      playingId === h.id
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'border-[#E4DFD5] text-[#44403C] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    {playingId === h.id ? (
                      <>
                        <Square className="w-3 h-3" />
                        Stop
                      </>
                    ) : loadingId === h.id ? (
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
                  className="font-arabic text-2xl lg:text-3xl text-[#1C1917] text-right py-6 leading-[2.15]"
                  lang="ar"
                  dir="rtl"
                >
                  {h.arabic}
                </p>

                <p className="text-sm font-serif italic text-[#78350F] leading-relaxed">
                  {h.transliteration}
                </p>
                <p className="text-base text-[#1C1917] leading-relaxed mt-3">
                  “{h.english}”
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-5 mt-6 border-t border-[#EBE6DF]">
                <span className="text-xs text-[#57534E]">{h.source}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(h)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#57534E] hover:text-[#1C1917] bg-[#FAF8F4] border border-[#EBE6DF] rounded transition-colors cursor-pointer"
                  >
                    {copiedId === h.id ? (
                      <>
                        <Check className="w-3 h-3 text-[#14532D]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAskDinAi(
                        `Please provide a concise scholarly commentary (Sharh) and practical application for this Hadith (${h.source}): "${h.english}"`
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#14532D] hover:bg-[#14532D]/10 border border-[#14532D]/30 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="w-3 h-3" />
                    Commentary
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredHadiths.length === 0 && (
          <div className="py-12 text-center text-sm text-[#57534E]">
            No Hadiths matched your search query.
          </div>
        )}
      </div>
    </section>
  );
}
