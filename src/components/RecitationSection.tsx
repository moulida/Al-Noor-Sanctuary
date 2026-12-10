import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Repeat,
  Download,
  Search,
  Square,
} from 'lucide-react';
import { QURAN_RECITERS, SURAH_LIST, TAJWID_RULES } from '../data/islamicData';
import { formatSeconds } from '../utils/islamicUtils';

export function RecitationSection() {
  const [selectedReciterId, setSelectedReciterId] = useState<string>(QURAN_RECITERS[0].id);
  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [volume, setVolume] = useState<number>(0.9);
  const [repeatOne, setRepeatOne] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [playingRuleId, setPlayingRuleId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tajwidAudioRef = useRef<HTMLAudioElement | null>(null);

  const currentReciter =
    QURAN_RECITERS.find((r) => r.id === selectedReciterId) ?? QURAN_RECITERS[0];
  const currentSurahMeta =
    SURAH_LIST.find((s) => s.number === selectedSurah) ?? SURAH_LIST[0];

  const streamUrl = `/api/audio/stream/${selectedReciterId}/${selectedSurah}`;

  const filteredSurahs = SURAH_LIST.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.englishName.toLowerCase().includes(q) ||
      s.englishTranslation.toLowerCase().includes(q) ||
      s.arabicName.includes(q) ||
      String(s.number) === q
    );
  });

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(null);
    setCurrentTime(0);
    setDuration(0);
    audio.load();
    if (isPlaying) {
      setIsBuffering(true);
      audio
        .play()
        .then(() => setIsBuffering(false))
        .catch(() => {
          setIsBuffering(false);
          setIsPlaying(false);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedReciterId, selectedSurah]);

  function togglePlayPause() {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(null);
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      setIsBuffering(true);
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsBuffering(false);
        })
        .catch(() => {
          setIsBuffering(false);
          setIsPlaying(false);
          setAudioError('Could not start audio stream. Please try another Surah or reciter.');
        });
    }
  }

  function handleSelectSurah(surahNumber: number) {
    setSelectedSurah(surahNumber);
    setIsPlaying(true);
  }

  function handleNextSurah() {
    setSelectedSurah((prev) => (prev < 114 ? prev + 1 : 1));
    setIsPlaying(true);
  }

  function handlePrevSurah() {
    setSelectedSurah((prev) => (prev > 1 ? prev - 1 : 114));
    setIsPlaying(true);
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    if (!audio) return;
    const val = Number(e.target.value);
    audio.currentTime = val;
    setCurrentTime(val);
  }

  return (
    <section
      id="recitations"
      className="py-20 border-t border-[#E4DFD5] bg-[#F4F1EA]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E4DFD5]">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#57534E] mb-3">
              Section II · Copyright-Free Sacred Audio Archive
            </p>
            <h2 className="text-3xl lg:text-5xl font-serif font-semibold text-[#1C1917] tracking-tight">
              Famous Quran Recitations &amp; Listening Room
            </h2>
          </div>
          <p className="text-sm lg:text-base text-[#57534E] max-w-md leading-relaxed">
            Stream complete 114-Surah Murattal recitations from renowned classical masters preserved in public broadcast and open Islamic audio archives.
          </p>
        </div>

        {/* Reciter Selection Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-8 pb-8">
          {QURAN_RECITERS.map((reciter) => {
            const active = reciter.id === selectedReciterId;
            return (
              <button
                key={reciter.id}
                type="button"
                onClick={() => setSelectedReciterId(reciter.id)}
                className={`text-left p-5 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                  active
                    ? 'bg-white border-[#14532D]'
                    : 'bg-[#FAF8F4] border-[#E4DFD5] hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-serif text-lg font-semibold text-[#1C1917]">
                    {reciter.name}
                  </p>
                  {active && (
                    <span className="text-xs font-medium text-[#14532D] whitespace-nowrap shrink-0">
                      Selected
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#57534E] mt-1.5">
                  {reciter.origin} · {reciter.style}
                </p>
                <p className="text-xs text-[#9A6B2F] mt-2">
                  {reciter.licenseNote}
                </p>
              </button>
            );
          })}
        </div>

        {/* Audio Player + Surah Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Active Audio Console */}
          <div className="lg:col-span-5 bg-white border border-[#E4DFD5] p-6 lg:p-8">
            <audio
              ref={audioRef}
              src={streamUrl}
              loop={repeatOne}
              preload="metadata"
              onTimeUpdate={() => {
                if (audioRef.current) {
                  setCurrentTime(audioRef.current.currentTime);
                }
              }}
              onLoadedMetadata={() => {
                if (audioRef.current) {
                  setDuration(audioRef.current.duration || 0);
                }
                setIsBuffering(false);
              }}
              onWaiting={() => setIsBuffering(true)}
              onCanPlay={() => setIsBuffering(false)}
              onEnded={() => {
                if (!repeatOne) {
                  handleNextSurah();
                }
              }}
              onError={() => {
                setIsBuffering(false);
                setIsPlaying(false);
                setAudioError(
                  'This Surah stream is temporarily unavailable for the selected reciter.'
                );
              }}
            />

            <p className="text-xs text-[#57534E] tracking-wide">
              Now Reciting · {currentReciter.name}
            </p>

            <div className="flex items-baseline justify-between gap-4 mt-3 pb-6 border-b border-[#EBE6DF]">
              <div>
                <h3 className="text-3xl font-serif font-semibold text-[#1C1917]">
                  {currentSurahMeta.number}. {currentSurahMeta.englishName}
                </h3>
                <p className="text-sm text-[#57534E] mt-1">
                  {currentSurahMeta.englishTranslation} · {currentSurahMeta.revelationType} ·{' '}
                  {currentSurahMeta.ayahCount} Ayahs
                </p>
              </div>
              <span
                className="font-arabic text-3xl text-[#14532D] shrink-0"
                lang="ar"
                dir="rtl"
              >
                {currentSurahMeta.arabicName}
              </span>
            </div>

            {audioError && (
              <p className="mt-4 text-xs text-[#9A3412] bg-[#9A3412]/10 px-3 py-2 rounded">
                {audioError}
              </p>
            )}

            {/* Scrubber */}
            <div className="pt-6">
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={Math.min(currentTime, duration || 100)}
                onChange={handleSeek}
                aria-label="Seek recitation audio"
                className="w-full accent-[#14532D] cursor-pointer"
              />
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#57534E] mt-1.5">
                <span>{formatSeconds(currentTime)}</span>
                <span>{isBuffering ? 'Loading stream...' : formatSeconds(duration)}</span>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center justify-between gap-4 pt-6">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevSurah}
                  aria-label="Previous Surah"
                  className="p-2.5 rounded-lg border border-[#E4DFD5] text-[#44403C] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Play Surah
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNextSurah}
                  aria-label="Next Surah"
                  className="p-2.5 rounded-lg border border-[#E4DFD5] text-[#44403C] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setRepeatOne((v) => !v)}
                aria-label="Toggle repeat Surah"
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  repeatOne
                    ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]'
                    : 'border-[#E4DFD5] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                Repeat
              </button>
            </div>

            {/* Secondary Controls: Speed, Volume, Download MP3 */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 mt-6 border-t border-[#EBE6DF]">
              <div className="flex items-center gap-1.5">
                {[0.75, 1, 1.25].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setPlaybackRate(rate)}
                    className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded transition-colors cursor-pointer ${
                      playbackRate === rate
                        ? 'bg-[#1C1917] text-[#FAF8F4]'
                        : 'bg-[#F2EFE9] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5 text-[#57534E]" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Audio volume"
                  className="w-20 accent-[#14532D] cursor-pointer"
                />
              </div>

              <a
                href={streamUrl}
                download={`Surah-${String(selectedSurah).padStart(3, '0')}-${selectedReciterId}.mp3`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Save MP3
              </a>
            </div>
          </div>

          {/* 114 Surahs Playlist Table */}
          <div className="lg:col-span-7 bg-white border border-[#E4DFD5]">
            <div className="p-4 border-b border-[#E4DFD5] flex items-center gap-3">
              <Search className="w-4 h-4 text-[#57534E] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any of the 114 Surahs by name, meaning, or number..."
                className="w-full text-sm bg-transparent text-[#1C1917] placeholder:text-[#78716C] focus:outline-none"
              />
            </div>

            <div className="max-h-[430px] overflow-y-auto divide-y divide-[#EBE6DF]">
              {filteredSurahs.map((surah) => {
                const isSelected = surah.number === selectedSurah;
                return (
                  <button
                    key={surah.number}
                    type="button"
                    onClick={() => handleSelectSurah(surah.number)}
                    className={`w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#14532D]/8'
                        : 'hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono tabular-nums text-xs text-[#57534E] w-7 shrink-0">
                        {String(surah.number).padStart(3, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1C1917] truncate">
                          {surah.englishName}
                          <span className="text-[#57534E] font-normal">
                            {' '}
                            — {surah.englishTranslation}
                          </span>
                        </p>
                        <p className="text-xs text-[#78716C] mt-0.5">
                          {surah.revelationType} · {surah.ayahCount} Ayahs
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span
                        className="font-arabic text-lg text-[#1C1917]"
                        lang="ar"
                        dir="rtl"
                      >
                        {surah.arabicName}
                      </span>
                      <span className="text-xs font-medium text-[#14532D]">
                        {isSelected && isPlaying ? 'Playing' : 'Listen'}
                      </span>
                    </div>
                  </button>
                );
              })}
              {filteredSurahs.length === 0 && (
                <div className="p-8 text-center text-sm text-[#57534E]">
                  No Surahs matched “{searchQuery}”.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Famous Qari Pronunciation & Tajwid Masterclass */}
        <div className="mt-14 pt-12 border-t border-[#E4DFD5]">
          <audio
            ref={tajwidAudioRef}
            onEnded={() => setPlayingRuleId(null)}
            onError={() => setPlayingRuleId(null)}
          />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8">
            <div>
              <p className="text-xs tracking-widest uppercase text-[#9A6B2F] font-medium mb-2">
                Copyright-Free Qari Pronunciation &amp; Tajwid Lab
              </p>
              <h3 className="text-2xl lg:text-3xl font-serif font-semibold text-[#1C1917]">
                Hear {currentReciter.name} Pronounce Core Tajwid Rules
              </h3>
              <p className="text-sm text-[#57534E] mt-1.5 max-w-2xl">
                {currentReciter.tajwidNote} Select any rule below to hear the authentic copyright-free Qari pronunciation of a real Quranic verse demonstrating that articulation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {TAJWID_RULES.map((rule) => {
              const isRulePlaying = playingRuleId === rule.id;
              const ayahAudioSrc = `/api/audio/ayah/${selectedReciterId}/${rule.exampleSurah}/${rule.exampleAyah}`;
              return (
                <div
                  key={rule.id}
                  className="bg-white border border-[#E4DFD5] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#EBE6DF]">
                      <div>
                        <h4 className="text-lg font-serif font-semibold text-[#1C1917]">
                          {rule.name}
                        </h4>
                        <p className="text-xs text-[#9A6B2F] mt-0.5">{rule.letters}</p>
                      </div>
                      <span className="font-arabic text-xl text-[#14532D] shrink-0" lang="ar">
                        {rule.arabicName}
                      </span>
                    </div>

                    <p className="text-xs text-[#57534E] leading-relaxed mt-3">
                      {rule.explanation}
                    </p>

                    <div className="mt-4 p-3.5 bg-[#FAF8F4] border border-[#EBE6DF]">
                      <p
                        className="font-arabic text-xl text-[#1C1917] text-right leading-[2]"
                        lang="ar"
                        dir="rtl"
                      >
                        {rule.exampleArabic}
                      </p>
                      <p className="text-xs font-serif italic text-[#78350F] mt-1.5">
                        {rule.exampleTranslit}
                      </p>
                      <p className="text-xs text-[#57534E] mt-1">
                        “{rule.exampleEnglish}” ({rule.exampleSurah}:{rule.exampleAyah})
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#EBE6DF] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#57534E] truncate">
                      {currentReciter.name.replace('Sheikh ', '')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const audio = tajwidAudioRef.current;
                        if (!audio) return;
                        if (isRulePlaying) {
                          audio.pause();
                          audio.currentTime = 0;
                          setPlayingRuleId(null);
                          return;
                        }
                        audio.src = ayahAudioSrc;
                        audio
                          .play()
                          .then(() => setPlayingRuleId(rule.id))
                          .catch(() => setPlayingRuleId(null));
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isRulePlaying
                          ? 'bg-[#9A3412] text-white'
                          : 'bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534]'
                      }`}
                    >
                      {isRulePlaying ? (
                        <>
                          <Square className="w-3 h-3" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          Play Qari Example
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
