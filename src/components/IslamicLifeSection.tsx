import { useState } from 'react';
import { Volume2, RotateCcw, Plus, Search, Calculator } from 'lucide-react';
import {
  ASMA_UL_HUSNA,
  DAILY_DUAS,
  FIVE_PILLARS,
  SIX_ARTICLES_OF_IMAN,
  SEERAH_MILESTONES,
  HIJRI_MONTHS,
  WUDU_STEPS,
  SALAH_RAKAAT_GUIDE,
  JUMUAH_SUNNAHS,
  MORNING_EVENING_ADHKAR,
} from '../data/islamicData';
import { playArabicPronunciation } from '../utils/pronunciationAudio';

const DHIKR_PHRASES = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'SubhanAllah',
    meaning: 'Glory be to Allah',
    target: 33,
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    meaning: 'All praise is for Allah',
    target: 33,
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    meaning: 'Allah is the Greatest',
    target: 34,
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullah',
    meaning: 'I seek forgiveness from Allah',
    target: 100,
  },
  {
    id: 'tahlil',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    transliteration: 'La ilaha illAllah',
    meaning: 'There is no deity except Allah',
    target: 100,
  },
];

export function IslamicLifeSection() {
  const [activeTab, setActiveTab] = useState<
    'names' | 'tasbih' | 'duas' | 'salah' | 'adhkar' | 'pillars' | 'wudu' | 'seerah'
  >('names');
  const [nameQuery, setNameQuery] = useState<string>('');
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  // Tasbih state persisted in localStorage
  const [selectedDhikrId, setSelectedDhikrId] = useState<string>('subhanallah');
  const [tasbihCounts, setTasbihCounts] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('alnoor_tasbih_counts');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Zakat Calculator state
  const [cashSavings, setCashSavings] = useState<string>('5000');
  const [goldSilverValue, setGoldSilverValue] = useState<string>('2500');
  const [investmentsValue, setInvestmentsValue] = useState<string>('4000');
  const [shortTermDebts, setShortTermDebts] = useState<string>('500');
  const [nisabThreshold, setNisabThreshold] = useState<string>('5950'); // approx 85g gold / silver option

  const currentDhikr =
    DHIKR_PHRASES.find((d) => d.id === selectedDhikrId) ?? DHIKR_PHRASES[0];
  const currentCount = tasbihCounts[currentDhikr.id] ?? 0;

  function incrementTasbih() {
    setTasbihCounts((prev) => {
      const updated = { ...prev, [currentDhikr.id]: (prev[currentDhikr.id] ?? 0) + 1 };
      try {
        localStorage.setItem('alnoor_tasbih_counts', JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }

  function resetTasbih() {
    setTasbihCounts((prev) => {
      const updated = { ...prev, [currentDhikr.id]: 0 };
      try {
        localStorage.setItem('alnoor_tasbih_counts', JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }

  async function handleSpeak(key: string, text: string) {
    try {
      setPlayingKey(key);
      await playArabicPronunciation(text, 0.95, () => setPlayingKey(null));
    } catch {
      setPlayingKey(null);
    }
  }

  const filteredNames = ASMA_UL_HUSNA.filter((n) => {
    const q = nameQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      n.transliteration.toLowerCase().includes(q) ||
      n.meaning.toLowerCase().includes(q) ||
      String(n.number) === q
    );
  });

  const netZakatable = Math.max(
    0,
    (Number(cashSavings) || 0) +
      (Number(goldSilverValue) || 0) +
      (Number(investmentsValue) || 0) -
      (Number(shortTermDebts) || 0)
  );
  const nisabNum = Math.max(0, Number(nisabThreshold) || 0);
  const zakatEligible = netZakatable >= nisabNum && netZakatable > 0;
  const zakatDue = zakatEligible ? netZakatable * 0.025 : 0;

  return (
    <section
      id="islamic-life"
      className="py-20 border-t border-[#E4DFD5] bg-[#F4F1EA]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E4DFD5]">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#57534E] mb-3">
              Section IV · Devotion, Knowledge &amp; Daily Practice
            </p>
            <h2 className="text-3xl lg:text-5xl font-serif font-semibold text-[#1C1917] tracking-tight">
              Asma-ul-Husna, Tasbih, Duas &amp; Pillars of Faith
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E8E3D9] rounded-lg">
            {(
              [
                { id: 'names', label: '99 Names' },
                { id: 'tasbih', label: 'Digital Tasbih' },
                { id: 'salah', label: 'Salah & Jumu’ah' },
                { id: 'adhkar', label: 'Morning/Evening Adhkar' },
                { id: 'duas', label: 'Daily Duas' },
                { id: 'pillars', label: 'Pillars & Zakat' },
                { id: 'wudu', label: 'Wudu Guide' },
                { id: 'seerah', label: 'Seerah & Hijri' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: 99 Names of Allah */}
        {activeTab === 'names' && (
          <div className="pt-8">
            <div className="flex items-center justify-between gap-4 mb-6 bg-white border border-[#E4DFD5] px-4 py-3 max-w-md">
              <Search className="w-4 h-4 text-[#57534E] shrink-0" />
              <input
                type="text"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder="Filter 99 Names by meaning or transliteration..."
                className="w-full text-sm bg-transparent text-[#1C1917] placeholder:text-[#78716C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[540px] overflow-y-auto pr-1">
              {filteredNames.map((item) => {
                const key = `name-${item.number}`;
                return (
                  <div
                    key={item.number}
                    className="bg-white border border-[#E4DFD5] p-5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-mono tabular-nums text-xs text-[#9A6B2F]">
                        {String(item.number).padStart(2, '0')}
                      </p>
                      <h3 className="text-lg font-serif font-semibold text-[#1C1917] mt-0.5">
                        {item.transliteration}
                      </h3>
                      <p className="text-xs text-[#57534E] mt-1">{item.meaning}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span
                        className="font-arabic text-2xl text-[#14532D]"
                        lang="ar"
                        dir="rtl"
                      >
                        {item.arabic}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSpeak(key, item.arabic)}
                        aria-label={`Pronounce ${item.transliteration}`}
                        className={`p-1.5 rounded transition-colors cursor-pointer ${
                          playingKey === key
                            ? 'bg-[#14532D] text-white'
                            : 'text-[#57534E] hover:bg-[#F2EFE9] hover:text-[#1C1917]'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Digital Tasbih */}
        {activeTab === 'tasbih' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              {DHIKR_PHRASES.map((d) => {
                const active = d.id === currentDhikr.id;
                const savedCount = tasbihCounts[d.id] ?? 0;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDhikrId(d.id)}
                    className={`w-full text-left p-5 border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      active
                        ? 'bg-white border-[#14532D]'
                        : 'bg-[#FAF8F4] border-[#E4DFD5] hover:bg-white'
                    }`}
                  >
                    <div>
                      <p className="text-base font-serif font-semibold text-[#1C1917]">
                        {d.transliteration}
                      </p>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        {d.meaning} · Target {d.target}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-arabic text-xl text-[#14532D]" lang="ar">
                        {d.arabic}
                      </p>
                      <p className="font-mono tabular-nums text-xs text-[#57534E] mt-1">
                        Count: {savedCount}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E4DFD5] p-8 lg:p-12 flex flex-col items-center text-center">
              <p className="text-xs uppercase tracking-widest text-[#57534E]">
                Active Dhikr · Target {currentDhikr.target}
              </p>
              <p
                className="font-arabic text-4xl lg:text-5xl text-[#14532D] mt-4"
                lang="ar"
                dir="rtl"
              >
                {currentDhikr.arabic}
              </p>
              <p className="text-xl font-serif italic text-[#1C1917] mt-2">
                {currentDhikr.transliteration}
              </p>
              <p className="text-sm text-[#57534E] mt-1">{currentDhikr.meaning}</p>

              <div className="my-8">
                <p className="font-mono tabular-nums text-6xl font-medium text-[#1C1917]">
                  {currentCount}
                </p>
                <p className="text-xs text-[#57534E] mt-2 font-mono tabular-nums">
                  {currentCount % currentDhikr.target} / {currentDhikr.target} in current cycle
                </p>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={incrementTasbih}
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] text-base font-medium transition-transform active:scale-95 cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                  Count Dhikr
                </button>
                <button
                  type="button"
                  onClick={resetTasbih}
                  className="inline-flex items-center gap-2 px-4 py-4 rounded-lg border border-[#E4DFD5] text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF8F4] text-sm font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Authentic Daily Duas */}
        {activeTab === 'duas' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
            {DAILY_DUAS.map((dua) => {
              const key = `dua-${dua.id}`;
              return (
                <article
                  key={dua.id}
                  className="bg-white border border-[#E4DFD5] p-6 lg:p-8 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EBE6DF]">
                      <div>
                        <p className="text-xs text-[#9A6B2F]">{dua.occasion}</p>
                        <h3 className="text-2xl font-serif font-semibold text-[#1C1917] mt-1">
                          {dua.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSpeak(key, dua.arabic)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          playingKey === key
                            ? 'bg-[#14532D] text-white border-[#14532D]'
                            : 'border-[#E4DFD5] text-[#44403C] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen
                      </button>
                    </div>

                    <p
                      className="font-arabic text-2xl lg:text-3xl text-[#1C1917] text-right py-6 leading-[2.1]"
                      lang="ar"
                      dir="rtl"
                    >
                      {dua.arabic}
                    </p>

                    <p className="text-sm font-serif italic text-[#78350F]">
                      {dua.transliteration}
                    </p>
                    <p className="text-sm text-[#292524] leading-relaxed mt-3">
                      “{dua.english}”
                    </p>
                  </div>

                  <p className="text-xs text-[#57534E] pt-5 mt-5 border-t border-[#EBE6DF]">
                    Source · {dua.reference}
                  </p>
                </article>
              );
            })}
          </div>
        )}

        {/* Tab 4: Five Pillars, Six Articles & Zakat Calculator */}
        {activeTab === 'pillars' && (
          <div className="pt-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Five Pillars */}
              <div className="lg:col-span-7 bg-white border border-[#E4DFD5] p-6 lg:p-8">
                <h3 className="text-2xl font-serif font-semibold text-[#1C1917] pb-4 border-b border-[#EBE6DF]">
                  The Five Pillars of Islam
                </h3>
                <div className="divide-y divide-[#EBE6DF]">
                  {FIVE_PILLARS.map((p) => (
                    <div key={p.number} className="py-4 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[#1C1917]">
                          <span className="font-mono text-xs text-[#9A6B2F] mr-2">
                            {p.number}
                          </span>
                          {p.name}
                        </p>
                        <p className="text-sm text-[#57534E] mt-1 leading-relaxed">
                          {p.summary}
                        </p>
                      </div>
                      <span className="font-arabic text-2xl text-[#14532D] shrink-0" lang="ar">
                        {p.arabic}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Six Articles of Iman */}
              <div className="lg:col-span-5 bg-white border border-[#E4DFD5] p-6 lg:p-8">
                <h3 className="text-2xl font-serif font-semibold text-[#1C1917] pb-4 border-b border-[#EBE6DF]">
                  The Six Articles of Faith (Iman)
                </h3>
                <div className="divide-y divide-[#EBE6DF]">
                  {SIX_ARTICLES_OF_IMAN.map((a, idx) => (
                    <div key={idx} className="py-3.5">
                      <p className="text-sm font-semibold text-[#1C1917]">
                        0{idx + 1}. {a.title}
                      </p>
                      <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                        {a.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Zakat Calculator */}
            <div className="bg-white border border-[#E4DFD5] p-6 lg:p-8">
              <div className="flex items-center gap-3 pb-5 border-b border-[#EBE6DF]">
                <Calculator className="w-5 h-5 text-[#14532D]" />
                <div>
                  <h3 className="text-2xl font-serif font-semibold text-[#1C1917]">
                    Zakat al-Mal Calculator (2.5%)
                  </h3>
                  <p className="text-xs text-[#57534E]">
                    Calculate annual purifying alms on wealth held for one lunar year (Hawl) above Nisab.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-6">
                <label className="block">
                  <span className="text-xs text-[#57534E] block mb-1.5">Cash &amp; Bank ($)</span>
                  <input
                    type="number"
                    min="0"
                    value={cashSavings}
                    onChange={(e) => setCashSavings(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#57534E] block mb-1.5">Gold &amp; Silver ($)</span>
                  <input
                    type="number"
                    min="0"
                    value={goldSilverValue}
                    onChange={(e) => setGoldSilverValue(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#57534E] block mb-1.5">Stocks &amp; Trade ($)</span>
                  <input
                    type="number"
                    min="0"
                    value={investmentsValue}
                    onChange={(e) => setInvestmentsValue(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#57534E] block mb-1.5">Short-Term Debts ($)</span>
                  <input
                    type="number"
                    min="0"
                    value={shortTermDebts}
                    onChange={(e) => setShortTermDebts(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#57534E] block mb-1.5">Nisab Threshold ($)</span>
                  <input
                    type="number"
                    min="0"
                    value={nisabThreshold}
                    onChange={(e) => setNisabThreshold(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917]"
                  />
                </label>
              </div>

              <div className="mt-6 pt-5 border-t border-[#EBE6DF] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#57534E]">
                    Net Zakatable Wealth:{' '}
                    <span className="font-mono tabular-nums font-medium text-[#1C1917]">
                      ${netZakatable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </p>
                  <p className="text-xs text-[#57534E] mt-1">
                    {zakatEligible
                      ? 'Status: Above Nisab threshold — Zakat is obligatory (2.5%).'
                      : 'Status: Below Nisab threshold — Zakat is not obligatory; voluntary Sadaqah is encouraged.'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-widest text-[#57534E]">
                    Estimated Zakat Due
                  </p>
                  <p className="text-3xl font-mono tabular-nums font-semibold text-[#14532D]">
                    ${zakatDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Step-by-Step Wudu (Ablution) Guide */}
        {activeTab === 'wudu' && (
          <div className="pt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WUDU_STEPS.map((w) => {
              const key = `wudu-${w.step}`;
              return (
                <div
                  key={w.step}
                  className="bg-white border border-[#E4DFD5] p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="font-mono text-xs text-[#9A6B2F]">
                      Step 0{w.step}
                    </p>
                    <h3 className="text-xl font-serif font-semibold text-[#1C1917] mt-1">
                      {w.title}
                    </h3>
                    <p className="text-sm text-[#57534E] leading-relaxed mt-3">
                      {w.instruction}
                    </p>
                  </div>

                  {w.arabic && (
                    <div className="mt-5 pt-4 border-t border-[#EBE6DF]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-serif italic text-[#78350F]">
                          {w.transliteration}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSpeak(key, w.arabic!)}
                          aria-label={`Pronounce ${w.title}`}
                          className={`p-1.5 rounded transition-colors cursor-pointer shrink-0 ${
                            playingKey === key
                              ? 'bg-[#14532D] text-white'
                              : 'text-[#57534E] hover:bg-[#F2EFE9]'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p
                        className="font-arabic text-xl text-[#14532D] text-right mt-2"
                        lang="ar"
                        dir="rtl"
                      >
                        {w.arabic}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 6: Seerah Timeline & 12 Hijri Months */}
        {activeTab === 'seerah' && (
          <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 bg-white border border-[#E4DFD5] p-6 lg:p-8">
              <h3 className="text-2xl font-serif font-semibold text-[#1C1917] pb-4 border-b border-[#EBE6DF]">
                Prophetic Seerah Milestones
              </h3>
              <div className="divide-y divide-[#EBE6DF]">
                {SEERAH_MILESTONES.map((m, idx) => (
                  <div key={idx} className="py-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-mono text-xs text-[#9A6B2F]">{m.year}</span>
                      <span className="font-arabic text-lg text-[#14532D]" lang="ar">
                        {m.arabic}
                      </span>
                    </div>
                    <h4 className="text-lg font-serif font-semibold text-[#1C1917] mt-1">
                      {m.title}
                    </h4>
                    <p className="text-sm text-[#57534E] mt-1.5 leading-relaxed">
                      {m.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-[#E4DFD5] p-6 lg:p-8">
              <h3 className="text-2xl font-serif font-semibold text-[#1C1917] pb-4 border-b border-[#EBE6DF]">
                The Twelve Months of the Hijri Calendar
              </h3>
              <div className="divide-y divide-[#EBE6DF]">
                {HIJRI_MONTHS.map((hm) => (
                  <div key={hm.number} className="py-3.5 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#1C1917]">
                        <span className="font-mono text-xs text-[#9A6B2F] mr-2">
                          {String(hm.number).padStart(2, '0')}
                        </span>
                        {hm.name}
                      </p>
                      <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                        {hm.significance}
                      </p>
                    </div>
                    <span className="font-arabic text-xl text-[#14532D] shrink-0" lang="ar">
                      {hm.arabic}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* Tab 7: Salah Raka'at Chart & Jumu'ah Sunnahs */}
        {activeTab === 'salah' && (
          <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white border border-[#E4DFD5] p-6 lg:p-8 overflow-x-auto">
              <h3 className="text-2xl font-serif font-semibold text-[#1C1917] pb-4 border-b border-[#EBE6DF]">
                Daily Salah Raka’at Reference Chart
              </h3>
              <table className="w-full text-left border-collapse mt-4 text-sm">
                <thead>
                  <tr className="border-b border-[#E4DFD5] text-xs uppercase tracking-wider text-[#57534E]">
                    <th className="py-3 pr-4">Prayer</th>
                    <th className="py-3 pr-4">Before Fard</th>
                    <th className="py-3 pr-4">Obligatory (Fard)</th>
                    <th className="py-3 pr-4">After Fard</th>
                    <th className="py-3">Recitation &amp; Witr</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE6DF]">
                  {SALAH_RAKAAT_GUIDE.map((row) => (
                    <tr key={row.prayer}>
                      <td className="py-3.5 pr-4 font-medium text-[#1C1917] whitespace-nowrap">
                        {row.prayer}{' '}
                        <span className="font-arabic text-base text-[#14532D] ml-1.5" lang="ar">
                          {row.arabic}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#57534E]">{row.beforeSunnah}</td>
                      <td className="py-3.5 pr-4 text-xs font-mono font-semibold text-[#14532D]">
                        {row.fard}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#57534E]">{row.afterSunnah}</td>
                      <td className="py-3.5 text-xs text-[#57534E]">{row.witrNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#E4DFD5] p-6 lg:p-8">
              <h3 className="text-2xl font-serif font-semibold text-[#1C1917] pb-4 border-b border-[#EBE6DF]">
                Blessed Sunnahs of Friday (Jumu’ah)
              </h3>
              <ol className="divide-y divide-[#EBE6DF] mt-2">
                {JUMUAH_SUNNAHS.map((tip, i) => (
                  <li key={i} className="py-3 text-sm text-[#292524] leading-relaxed flex gap-3">
                    <span className="font-mono text-xs text-[#9A6B2F] pt-0.5 shrink-0">
                      0{i + 1}
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {/* Tab 8: Morning & Evening Adhkar */}
        {activeTab === 'adhkar' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
            {MORNING_EVENING_ADHKAR.map((item) => {
              const key = `adhkar-${item.id}`;
              return (
                <article
                  key={item.id}
                  className="bg-white border border-[#E4DFD5] p-6 lg:p-8 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EBE6DF]">
                      <div>
                        <p className="text-xs text-[#9A6B2F]">
                          {item.repetition} · {item.source}
                        </p>
                        <h3 className="text-xl font-serif font-semibold text-[#1C1917] mt-1">
                          {item.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSpeak(key, item.arabic)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          playingKey === key
                            ? 'bg-[#14532D] text-white border-[#14532D]'
                            : 'border-[#E4DFD5] text-[#44403C] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen
                      </button>
                    </div>

                    <p
                      className="font-arabic text-2xl lg:text-3xl text-[#1C1917] text-right py-6 leading-[2.1]"
                      lang="ar"
                      dir="rtl"
                    >
                      {item.arabic}
                    </p>
                    <p className="text-sm font-serif italic text-[#78350F]">
                      {item.transliteration}
                    </p>
                    <p className="text-sm text-[#292524] leading-relaxed mt-3">
                      “{item.english}”
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
