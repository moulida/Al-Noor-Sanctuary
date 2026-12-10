import { useState } from 'react';
import { Volume2, Square, Copy, Check, MessageSquare, BookOpen } from 'lucide-react';
import { SIX_KALIMAS, KalimaItem } from '../data/islamicData';
import { GeometricPlate } from './GeometricPlate';
import {
  playArabicPronunciation,
  stopActivePronunciation,
} from '../utils/pronunciationAudio';

interface KalimaSectionProps {
  onAskDinAi: (prompt: string) => void;
}

export function KalimaSection({ onAskDinAi }: KalimaSectionProps) {
  const [selectedId, setSelectedId] = useState<number>(1);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<number | null>(null);
  const [slowMode, setSlowMode] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});

  const activeKalima: KalimaItem =
    SIX_KALIMAS.find((k) => k.id === selectedId) ?? SIX_KALIMAS[0];

  async function handleListen(kalima: KalimaItem) {
    setAudioError(null);
    if (playingId === kalima.id) {
      stopActivePronunciation();
      setPlayingId(null);
      return;
    }

    try {
      setLoadingAudioId(kalima.id);
      setPlayingId(null);
      await playArabicPronunciation(kalima.arabic, slowMode ? 0.8 : 1.0, () => {
        setPlayingId(null);
      });
      setPlayingId(kalima.id);
    } catch (err) {
      setAudioError(
        err instanceof Error ? err.message : 'Unable to play pronunciation right now.'
      );
      setPlayingId(null);
    } finally {
      setLoadingAudioId(null);
    }
  }

  function handleCopy(kalima: KalimaItem) {
    const content = `${kalima.title} — ${kalima.subtitle}\n\n${kalima.arabic}\n\nPronunciation: ${kalima.transliteration}\n\nTranslation: ${kalima.english}`;
    navigator.clipboard.writeText(content).then(() => {
      setCopiedId(kalima.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }

  return (
    <section
      id="kalimas"
      className="py-20 border-t border-[#E4DFD5] bg-[#FAF8F4]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E4DFD5]">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#57534E] mb-3">
              Section I · Core Declarations of Faith
            </p>
            <h2 className="text-3xl lg:text-5xl font-serif font-semibold text-[#1C1917] tracking-tight">
              The Six Kalimas in Script, Light &amp; Voice
            </h2>
          </div>
          <p className="text-sm lg:text-base text-[#57534E] max-w-md leading-relaxed">
            Study the six foundational declarations of Islamic devotion with classical Arabic calligraphy, syllable-by-syllable pronunciation, English meaning, and studio voice articulation.
          </p>
        </div>

        {/* Selector Strip */}
        <div
          className="flex items-center gap-2 overflow-x-auto py-6 border-b border-[#E4DFD5]"
          role="tablist"
          aria-label="Select a Kalima"
        >
          {SIX_KALIMAS.map((item) => {
            const isSelected = item.id === activeKalima.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedId(item.id);
                  setAudioError(null);
                }}
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                  isSelected
                    ? 'bg-[#14532D] text-[#FAF8F4]'
                    : 'bg-[#F2EFE9] text-[#44403C] hover:bg-[#E7E2D8] hover:text-[#1C1917]'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>

        {/* Exhibition Detail View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 items-stretch">
          {/* Left: Hyper-Realistic Photographic Plate or Geometric Illumination */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[300px] bg-[#EFECE6] border border-[#E4DFD5] overflow-hidden">
              {activeKalima.image && !brokenImages[activeKalima.id] ? (
                <img
                  src={activeKalima.image}
                  alt={activeKalima.imageCaption}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setBrokenImages((prev) => ({ ...prev, [activeKalima.id]: true }))
                  }
                  className="w-full h-full object-cover aspect-[4/3] lg:aspect-auto"
                />
              ) : (
                <GeometricPlate
                  variant={activeKalima.visualVariant || 'geometric-istighfar'}
                  arabicSnippet={activeKalima.arabic.split(' ').slice(0, 4).join(' ')}
                />
              )}
            </div>
            <p className="text-xs font-serif italic text-[#57534E] mt-3">
              {activeKalima.imageCaption}
            </p>
          </div>

          {/* Right: Arabic, Transliteration, Pronunciation Controls & Word Breakdown */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#E4DFD5] p-6 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EBE6DF]">
                <div>
                  <span className="text-xs text-[#57534E] tracking-wide">
                    {activeKalima.subtitle} · Classical Arabic &amp; English
                  </span>
                  <h3 className="text-2xl lg:text-3xl font-serif font-semibold text-[#1C1917] mt-1">
                    {activeKalima.title}
                  </h3>
                </div>

                {/* Speed & Audio Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSlowMode((v) => !v)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                      slowMode
                        ? 'border-[#9A6B2F] bg-[#9A6B2F]/10 text-[#78350F]'
                        : 'border-[#E4DFD5] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                    title="Toggle slower learning pace"
                  >
                    {slowMode ? 'Pace: 0.8x Slow' : 'Pace: 1.0x Normal'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleListen(activeKalima)}
                    disabled={loadingAudioId === activeKalima.id}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                  >
                    {playingId === activeKalima.id ? (
                      <>
                        <Square className="w-3.5 h-3.5" />
                        Stop Audio
                      </>
                    ) : loadingAudioId === activeKalima.id ? (
                      <span>Synthesizing Voice...</span>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen Pronunciation
                      </>
                    )}
                  </button>
                </div>
              </div>

              {audioError && (
                <p className="mt-4 text-xs text-[#9A3412] bg-[#9A3412]/10 px-3 py-2 rounded">
                  {audioError}
                </p>
              )}

              {/* Arabic Calligraphy */}
              <div className="py-8 border-b border-[#EBE6DF]">
                <p
                  className="font-arabic text-3xl lg:text-4xl text-[#1C1917] text-right leading-[2.2]"
                  lang="ar"
                  dir="rtl"
                >
                  {activeKalima.arabic}
                </p>
              </div>

              {/* Phonetic Pronunciation */}
              <div className="py-6 border-b border-[#EBE6DF]">
                <p className="text-xs uppercase tracking-widest text-[#9A6B2F] font-medium mb-2">
                  Phonetic Pronunciation
                </p>
                <p className="text-base lg:text-lg font-serif italic text-[#292524] leading-relaxed">
                  {activeKalima.transliteration}
                </p>
              </div>

              {/* English Translation */}
              <div className="py-6 border-b border-[#EBE6DF]">
                <p className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-2">
                  English Translation
                </p>
                <p className="text-base text-[#1C1917] leading-relaxed">
                  “{activeKalima.english}”
                </p>
                <p className="text-sm text-[#57534E] leading-relaxed mt-3">
                  {activeKalima.reflection}
                </p>
              </div>

              {/* Key Phrase Pronunciation Breakdown */}
              <div className="pt-6">
                <p className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-3">
                  Phrase-by-Phrase Articulation
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeKalima.wordGuide.map((w, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 p-3 bg-[#FAF8F4] border border-[#EBE6DF]"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#14532D] truncate">
                          {w.phonetic}
                        </p>
                        <p className="text-xs text-[#57534E] mt-0.5 leading-snug">
                          {w.meaning}
                        </p>
                      </div>
                      <span
                        className="font-arabic text-lg text-[#1C1917] shrink-0"
                        lang="ar"
                        dir="rtl"
                      >
                        {w.arabic}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-6 mt-6 border-t border-[#EBE6DF]">
              <button
                type="button"
                onClick={() => handleCopy(activeKalima)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#44403C] bg-[#F2EFE9] hover:bg-[#E7E2D8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === activeKalima.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#14532D]" />
                    Copied Text
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Arabic &amp; English
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onAskDinAi(
                    `Please explain the spiritual meaning, Tajwid pronunciation nuances, and daily reflection of ${activeKalima.title} (${activeKalima.subtitle}).`
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#14532D] border border-[#14532D]/30 hover:bg-[#14532D]/5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Ask Din AI About This Kalima
              </button>
            </div>
          </div>
        </div>

        {/* All Six Kalimas Quick Index */}
        <div className="mt-14 pt-10 border-t border-[#E4DFD5]">
          <div className="flex items-center gap-2 text-xs text-[#57534E] mb-6">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Complete Quick Reference · Click any Kalima to open above</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SIX_KALIMAS.map((k) => {
              const isSelected = k.id === activeKalima.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedId(k.id)}
                  className={`text-left p-5 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#14532D]'
                      : 'bg-[#F5F2EB] border-[#E4DFD5] hover:bg-white'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-serif font-semibold text-[#1C1917]">
                      {k.title}
                    </span>
                    <span className="text-xs text-[#57534E]">{k.subtitle}</span>
                  </div>
                  <p
                    className="font-arabic text-xl text-[#1C1917] text-right mt-3 line-clamp-1"
                    lang="ar"
                    dir="rtl"
                  >
                    {k.arabic}
                  </p>
                  <p className="text-xs text-[#57534E] mt-2 line-clamp-2 leading-relaxed">
                    {k.english}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
