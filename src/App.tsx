import { useEffect, useMemo, useState } from 'react';
import { MapPin, Menu, MessageSquare, Send, ShieldCheck, X } from 'lucide-react';
import { HERO_IMAGE, WORLD_CITIES } from './data/islamicData';
import {
  calculatePrayerTimes,
  calculateQiblaBearing,
  getGregorianDateString,
  getHijriDateString,
  inferDefaultCityIdFromTimezone,
} from './utils/islamicUtils';
import { KalimaSection } from './components/KalimaSection';
import { RecitationSection } from './components/RecitationSection';
import { QuranReaderSection } from './components/QuranReaderSection';
import { HadithSection } from './components/HadithSection';
import { ScienceAndIslamSection } from './components/ScienceAndIslamSection';
import { QiblaCompassSection } from './components/QiblaCompassSection';
import { IslamicLifeSection } from './components/IslamicLifeSection';
import { CommunityPostsSection } from './components/CommunityPostsSection';
import { FirestoreErrorBoundary } from './components/FirestoreErrorBoundary';
import { AdminSession } from './components/KittyMemorialPost';
import { AdminRefatPanel, SiteContentOverrides } from './components/AdminRefatPanel';
import { DinAiStudio } from './components/DinAiStudio';

const DEFAULT_SITE_OVERRIDES: SiteContentOverrides = {
  heroTitle: 'Sacred Knowledge, Illuminated for Every Heart',
  heroSubtitle:
    'Explore the Six Kalimas in classical Arabic and English with studio voice pronunciation, listen to copyright-free famous Qaris, read or download the Holy Quran PDF, explore Science & Islam, and study with Din AI.',
  announcement: '',
  kittyPost: {
    title: 'My Old Calico Kitty Under the Black Umbrella',
    petName: 'Beloved Childhood Calico Kitty',
    eraLabel: 'Cherished Old Photo Memory',
    body: 'This treasured photograph captures my old tricolor calico kitten resting calmly on glossy white tiles beneath the wide shade of an open dark umbrella. She has warm ginger-orange and deep tabby brown markings framing a crisp white chest and soft white front paws, a tiny pink nose, delicate white whiskers, and bright, attentive eyes looking straight toward the camera. Just beside her rests the umbrella’s dark forest-green carved handle with its wrist strap, while a small round orange ball sits tucked quietly behind her in the cool shadow. In Islamic tradition, caring gently for cats and household creatures is remembered as an act of quiet mercy (rahmah).',
    citation: 'Sahih al-Bukhari 3318 & Sunan Abi Dawud 75 (Kindness & Purity toward Cats)',
  },
};

export default function App() {
  const [selectedCityId, setSelectedCityId] = useState<string>(() =>
    inferDefaultCityIdFromTimezone()
  );
  const [customCoords, setCustomCoords] = useState<{
    name: string;
    lat: number;
    lng: number;
    tzOffset: number;
  } | null>(null);
  const [gpsFeedback, setGpsFeedback] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [dinPrompt, setDinPrompt] = useState<string | null>(null);

  // Quick Floating Din AI Drawer state
  const [quickOpen, setQuickOpen] = useState<boolean>(false);
  const [quickInput, setQuickInput] = useState<string>('');
  const [quickMessages, setQuickMessages] = useState<
    Array<{ role: 'user' | 'model'; text: string }>
  >([
    {
      role: 'model',
      text: 'As-salamu alaykum. Need a quick Quran reference, Dua, or ruling overview? Ask Din AI from anywhere on this page.',
    },
  ]);
  const [quickLoading, setQuickLoading] = useState<boolean>(false);
  const [quickError, setQuickError] = useState<string | null>(null);

  // Legal / Attribution Modal state
  const [legalModal, setLegalModal] = useState<'copyright' | 'methodology' | null>(null);

  // Admin Refat session (strictly in memory) & editable site content overrides
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [adminPanelOpen, setAdminPanelOpen] = useState<boolean>(false);
  const [siteOverrides, setSiteOverrides] = useState<SiteContentOverrides>(DEFAULT_SITE_OVERRIDES);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/public-state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<SiteContentOverrides> | null) => {
        if (active && data && data.heroTitle && data.kittyPost) {
          setSiteOverrides({
            heroTitle: data.heroTitle,
            heroSubtitle: data.heroSubtitle || DEFAULT_SITE_OVERRIDES.heroSubtitle,
            announcement: data.announcement || '',
            kittyPost: data.kittyPost,
          });
        }
      })
      .catch(() => {
        // Keep clean defaults
      });
    return () => {
      active = false;
    };
  }, []);

  const activeLocation = useMemo(() => {
    if (customCoords) return customCoords;
    const found = WORLD_CITIES.find((c) => c.id === selectedCityId) ?? WORLD_CITIES[0];
    return {
      name: `${found.name}, ${found.country}`,
      lat: found.lat,
      lng: found.lng,
      tzOffset: found.tzOffset,
    };
  }, [customCoords, selectedCityId]);

  const prayerTimes = useMemo(
    () =>
      calculatePrayerTimes(
        activeLocation.lat,
        activeLocation.lng,
        activeLocation.tzOffset,
        now
      ),
    [activeLocation, now]
  );

  const qibla = useMemo(
    () => calculateQiblaBearing(activeLocation.lat, activeLocation.lng),
    [activeLocation]
  );

  const hijriDate = useMemo(() => getHijriDateString(now), [now]);
  const gregorianDate = useMemo(() => getGregorianDateString(now), [now]);

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setGpsFeedback(
        'Geolocation is not supported in this browser. Please select your city manually.'
      );
      return;
    }
    setGpsFeedback('Detecting your GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tzOffset = -new Date().getTimezoneOffset() / 60;
        setCustomCoords({
          name: 'Detected GPS Location',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          tzOffset,
        });
        setGpsFeedback(
          `GPS locked (${pos.coords.latitude.toFixed(4)}°, ${pos.coords.longitude.toFixed(4)}°).`
        );
      },
      (err) => {
        setGpsFeedback(
          err.code === 1
            ? 'Location permission was declined. Select your city from the dropdown to compute Qibla & prayer times.'
            : 'Unable to retrieve GPS coordinates right now. Please select a city from the dropdown.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function handleAskDinAi(prompt: string) {
    setDinPrompt(prompt);
    const el = document.getElementById('din-ai');
    el?.scrollIntoView({ behavior: 'smooth' });
  }

  async function sendQuickDinMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || quickLoading) return;
    setQuickError(null);
    const nextHistory = [...quickMessages, { role: 'user' as const, text: trimmed }];
    setQuickMessages([...nextHistory, { role: 'model' as const, text: '' }]);
    setQuickInput('');
    setQuickLoading(true);

    try {
      const res = await fetch('/api/din/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextHistory, useSearch: true }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Din AI request failed.');
      }
      const reader = res.body?.getReader();
      if (!reader) throw new Error('Stream unavailable.');
      const decoder = new TextDecoder();
      let buf = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const events = buf.split('\n\n');
        buf = events.pop() || '';
        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          const raw = line.slice(5).trim();
          if (!raw) continue;
          const parsed = JSON.parse(raw) as { text?: string; error?: string };
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.text) {
            setQuickMessages((prev) => {
              const copy = [...prev];
              const idx = copy.length - 1;
              if (idx >= 0 && copy[idx].role === 'model') {
                copy[idx] = { ...copy[idx], text: copy[idx].text + parsed.text };
              }
              return copy;
            });
          }
        }
      }
    } catch (err) {
      setQuickError(err instanceof Error ? err.message : 'Unable to reach Din AI.');
      setQuickMessages((prev) => prev.filter((m, idx) => !(idx === prev.length - 1 && m.text === '')));
    } finally {
      setQuickLoading(false);
    }
  }

  return (
    <div id="top" className="min-h-screen bg-[#FAF8F4] text-[#1C1917] flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-xs border-b border-[#E4DFD5]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#top"
            className="text-xl font-serif font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            Al-Noor Sanctuary
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
          >
            <a
              href="#kalimas"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Kalimas
            </a>
            <a
              href="#quran"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Quran &amp; PDF
            </a>
            <a
              href="#hadith"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Hadith
            </a>
            <a
              href="#qibla-compass"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Compass
            </a>
            <a
              href="#community-posts"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Community
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#din-ai"
              className="hidden sm:inline-flex px-4 py-2 text-xs font-medium text-[#FAF8F4] bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
            >
              Ask Din AI
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-[#1C1917] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#E4DFD5] bg-[#FAF8F4] px-6 py-4 flex flex-col gap-3 text-sm font-medium text-[#44403C]">
            <a href="#kalimas" onClick={() => setMobileMenuOpen(false)}>
              Kalimas
            </a>
            <a href="#recitations" onClick={() => setMobileMenuOpen(false)}>
              Qari Recitations
            </a>
            <a href="#quran" onClick={() => setMobileMenuOpen(false)}>
              Quran &amp; PDF
            </a>
            <a href="#hadith" onClick={() => setMobileMenuOpen(false)}>
              Hadith
            </a>
            <a href="#science-islam" onClick={() => setMobileMenuOpen(false)}>
              Science &amp; Islam
            </a>
            <a href="#qibla-compass" onClick={() => setMobileMenuOpen(false)}>
              Compass
            </a>
            <a href="#islamic-life" onClick={() => setMobileMenuOpen(false)}>
              Salah, Adhkar &amp; Names
            </a>
            <a href="#community-posts" onClick={() => setMobileMenuOpen(false)}>
              Community Posts (Video, Audio &amp; Text)
            </a>
            <a href="#din-ai" onClick={() => setMobileMenuOpen(false)} className="text-[#14532D]">
              Ask Din AI
            </a>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {siteOverrides.announcement && (
          <div className="bg-[#14532D] text-[#FAF8F4] px-6 py-2.5 text-center text-xs font-medium">
            {siteOverrides.announcement}
          </div>
        )}
        {/* Hero Exhibition Section */}
        <section className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              {/* Hero Left Column */}
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div>
                  <p className="text-xs tracking-widest uppercase text-[#9A6B2F] font-medium">
                    Sacred Text · Classical Audio · Living Guidance
                  </p>
                  <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-serif font-semibold text-[#1C1917] leading-[1.08] tracking-tight">
                    {siteOverrides.heroTitle}
                  </h1>
                  <p className="mt-6 text-base lg:text-lg text-[#57534E] leading-relaxed max-w-xl">
                    {siteOverrides.heroSubtitle}
                  </p>
                </div>

                <div className="pt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#kalimas"
                    className="px-6 py-3 text-sm font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Six Kalimas
                  </a>
                  <a
                    href="#quran"
                    className="px-6 py-3 text-sm font-medium border border-[#D6CEBE] bg-white text-[#1C1917] rounded-lg hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0"
                  >
                    Read &amp; Download Quran PDF
                  </a>
                </div>
              </div>

              {/* Hero Right Column: Hyper-realistic Courtyard Photography */}
              <div className="lg:col-span-6 flex flex-col">
                <div className="flex-1 min-h-[320px] border border-[#E4DFD5] bg-[#EFECE6] overflow-hidden">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Historic marble mosque courtyard at dawn golden hour with stone arches and reflecting pool"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover aspect-[16/9] lg:aspect-auto"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-10 bg-gradient-to-br from-[#F2ECE0] to-[#E6DEC8]">
                      <p className="font-arabic text-4xl text-[#14532D]">
                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                      </p>
                    </div>
                  )}
                </div>
                <p className="text-xs font-serif italic text-[#57534E] mt-2.5">
                  Fig. 1 — Dawn golden hour across historic limestone courtyard arches and tranquil reflecting basin
                </p>
              </div>
            </div>

            {/* Full-width 4-Column Operational & Prayer Strip */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E4DFD5] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#E4DFD5]">
              {/* Col 1: Hijri & Gregorian Calendar */}
              <div className="p-5">
                <p className="text-xs uppercase tracking-widest text-[#57534E]">
                  Islamic Calendar
                </p>
                <p className="text-lg font-serif font-semibold text-[#1C1917] mt-1.5">
                  {hijriDate}
                </p>
                <p className="text-xs text-[#78716C] mt-1">{gregorianDate}</p>
              </div>

              {/* Col 2: Location Selector */}
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs uppercase tracking-widest text-[#57534E]">
                    Prayer Location
                  </p>
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    className="inline-flex items-center gap-1 text-xs text-[#14532D] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MapPin className="w-3 h-3" />
                    Use GPS
                  </button>
                </div>
                <select
                  aria-label="Select prayer calculation city"
                  value={customCoords ? 'custom' : selectedCityId}
                  onChange={(e) => {
                    setCustomCoords(null);
                    setGpsFeedback(null);
                    setSelectedCityId(e.target.value);
                  }}
                  className="mt-2 w-full text-sm font-medium text-[#1C1917] bg-[#FAF8F4] border border-[#E4DFD5] px-2.5 py-1.5"
                >
                  {customCoords && <option value="custom">{customCoords.name}</option>}
                  {WORLD_CITIES.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}, {city.country}
                    </option>
                  ))}
                </select>
              </div>

              {/* Col 3: Today's Prayer Schedule */}
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs uppercase tracking-widest text-[#57534E]">
                    Next: {prayerTimes.nextName}
                  </p>
                  <span className="font-mono tabular-nums text-xs text-[#14532D] font-medium">
                    in {prayerTimes.countdown}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5 mt-2.5 text-center">
                  {[
                    { label: 'Fajr', time: prayerTimes.fajr },
                    { label: 'Dhuhr', time: prayerTimes.dhuhr },
                    { label: 'Asr', time: prayerTimes.asr },
                    { label: 'Magh', time: prayerTimes.maghrib },
                    { label: 'Isha', time: prayerTimes.isha },
                  ].map((p) => (
                    <div
                      key={p.label}
                      className={`py-1 px-0.5 rounded ${
                        prayerTimes.nextName.startsWith(p.label.slice(0, 3))
                          ? 'bg-[#14532D]/10 text-[#14532D]'
                          : 'text-[#1C1917]'
                      }`}
                    >
                      <span className="block text-[10px] text-[#57534E]">{p.label}</span>
                      <span className="block font-mono tabular-nums text-[11px] font-medium">
                        {p.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Col 4: True North Qibla Bearing (True 0°-aligned Needle SVG) */}
              <a
                href="#qibla-compass"
                className="p-5 flex items-center justify-between gap-4 hover:bg-[#FAF8F4] transition-colors"
              >
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#57534E]">
                    Qibla Bearing
                  </p>
                  <p className="font-mono tabular-nums text-xl font-semibold text-[#1C1917] mt-1">
                    {qibla.isAtKaaba ? 'At Makkah' : `${qibla.exactDegrees}° ${qibla.cardinal}`}
                  </p>
                  <p className="text-xs text-[#14532D] mt-0.5 underline underline-offset-2">
                    Open Interactive Compass
                  </p>
                </div>
                <div
                  className="w-12 h-12 rounded-full border border-[#D6CEBE] bg-[#FAF8F4] flex items-center justify-center shrink-0"
                  title={`True-North Qibla direction: ${qibla.exactDegrees} degrees ${qibla.cardinal}`}
                >
                  <svg viewBox="0 0 40 40" className="w-10 h-10" aria-hidden="true">
                    <text x="20" y="9" textAnchor="middle" className="fill-[#9A3412] text-[6px] font-mono">
                      N
                    </text>
                    <g transform={`rotate(${qibla.exactDegrees} 20 20)`}>
                      <polygon points="20,9 16,23 20,20 24,23" fill="#14532D" />
                      <polygon points="20,31 17,22 20,24 23,22" fill="#C7BFB1" />
                    </g>
                    <circle cx="20" cy="20" r="2" fill="#1C1917" />
                  </svg>
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* Section I: The Six Kalimas */}
        <KalimaSection onAskDinAi={handleAskDinAi} />

        {/* Section II: Copyright-Free Quran Recitations & Tajwid Pronunciation */}
        <RecitationSection />

        {/* Section III: Online Quran Reader & Downloadable PDF */}
        <QuranReaderSection onAskDinAi={handleAskDinAi} />

        {/* Section IV: Authenticated Hadith Library */}
        <HadithSection onAskDinAi={handleAskDinAi} />

        {/* Section V: Science & Islam */}
        <ScienceAndIslamSection onAskDinAi={handleAskDinAi} />

        {/* Section VI: Live Qibla Compass & Sanctuary Wayfinder */}
        <QiblaCompassSection
          activeLocation={activeLocation}
          selectedCityId={selectedCityId}
          isCustomGps={Boolean(customCoords)}
          gpsFeedback={gpsFeedback}
          onSelectCity={(cityId) => {
            setCustomCoords(null);
            setGpsFeedback(null);
            setSelectedCityId(cityId);
          }}
          onUseMyLocation={handleUseMyLocation}
        />

        {/* Section VII: Asma-ul-Husna, Tasbih, Salah Raka'at, Adhkar, Duas, Pillars, Wudu & Seerah */}
        <IslamicLifeSection />

        {/* Section VIII: Community Video, Audio & Text Posts */}
        <FirestoreErrorBoundary>
          <CommunityPostsSection
            onAskDinAi={handleAskDinAi}
            kittyPostContent={siteOverrides.kittyPost}
            adminSession={adminSession}
            onAdminUnlocked={(session) => {
              setAdminSession(session);
              setAdminPanelOpen(true);
            }}
            onOpenAdminPanel={() => setAdminPanelOpen(true)}
          />
        </FirestoreErrorBoundary>

        {/* Section IX: Din AI Studio */}
        <DinAiStudio
          externalPrompt={dinPrompt}
          onExternalPromptConsumed={() => setDinPrompt(null)}
        />
      </main>

      {adminSession && (
        <AdminRefatPanel
          open={adminPanelOpen}
          session={adminSession}
          overrides={siteOverrides}
          onClose={() => setAdminPanelOpen(false)}
          onLockAdmin={() => {
            setAdminSession(null);
            setAdminPanelOpen(false);
          }}
          onApplyOverrides={(next) => setSiteOverrides(next)}
        />
      )}

      {/* Floating Compact Quick-Access Din AI Companion & Active Admin Switch */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
        {adminSession && !quickOpen && (
          <button
            type="button"
            onClick={() => setAdminPanelOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#9A6B2F] text-white shadow-md hover:bg-[#7D5524] transition-colors text-xs font-medium cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            Admin {adminSession.adminName}
          </button>
        )}
        {!quickOpen ? (
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#14532D] text-[#FAF8F4] shadow-md hover:bg-[#166534] transition-colors text-xs font-medium cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            Ask Din AI
          </button>
        ) : (
          <div className="w-[340px] sm:w-[390px] bg-white border border-[#D6CEBE] shadow-xl flex flex-col max-h-[470px]">
            <div className="px-4 py-3 border-b border-[#E4DFD5] bg-[#FAF8F4] flex items-center justify-between">
              <div>
                <p className="text-sm font-serif font-semibold text-[#1C1917]">
                  Din AI Quick Companion
                </p>
                <p className="text-[11px] text-[#57534E]">
                  Instant Quran &amp; Islamic reference anywhere
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="#din-ai"
                  onClick={() => setQuickOpen(false)}
                  className="text-xs text-[#14532D] hover:underline"
                >
                  Full Studio
                </a>
                <button
                  type="button"
                  onClick={() => setQuickOpen(false)}
                  aria-label="Close Din AI drawer"
                  className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF8F4]/40">
              {quickMessages.map((m, i) => (
                <div
                  key={i}
                  className={`p-3 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#14532D] text-[#FAF8F4] ml-8 rounded-lg'
                      : 'bg-white border border-[#E4DFD5] text-[#1C1917] mr-4'
                  }`}
                >
                  {m.text || 'Reflecting...'}
                </div>
              ))}
              {quickError && (
                <p className="text-xs text-[#9A3412] bg-[#9A3412]/10 p-2 rounded">
                  {quickError}
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuickDinMessage(quickInput);
              }}
              className="p-3 border-t border-[#E4DFD5] bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Ask a quick question..."
                className="flex-1 px-3 py-2 text-xs border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] focus:outline-none focus:border-[#14532D]"
              />
              <button
                type="submit"
                disabled={quickLoading || !quickInput.trim()}
                className="p-2 rounded bg-[#14532D] text-[#FAF8F4] hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
                aria-label="Send quick question"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Professional Islamic Sanctuary Footer & Copyright */}
      <footer className="border-t border-[#E4DFD5] bg-[#F2EFE9] pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#DCD6CA]">
            <div className="md:col-span-5">
              <p className="font-serif text-2xl font-semibold text-[#1C1917]">
                Al-Noor Sanctuary
              </p>
              <p className="font-arabic text-lg text-[#14532D] mt-1" lang="ar">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p className="text-xs text-[#57534E] mt-3 max-w-md leading-relaxed">
                An archival Islamic sanctuary dedicated to sacred text preservation, Tajwid &amp; Qari pronunciation, verified Hadith, Science &amp; Revelation, daily worship etiquette, and respectful AI-assisted learning.
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-3">
                Sanctuary Index
              </p>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs font-medium text-[#44403C]">
                <a href="#kalimas" className="hover:text-[#14532D]">
                  Six Kalimas
                </a>
                <a href="#recitations" className="hover:text-[#14532D]">
                  Qari Recitations
                </a>
                <a href="#quran" className="hover:text-[#14532D]">
                  Holy Quran &amp; PDF
                </a>
                <a href="#hadith" className="hover:text-[#14532D]">
                  Hadith Library
                </a>
                <a href="#science-islam" className="hover:text-[#14532D]">
                  Science &amp; Islam
                </a>
                <a href="#qibla-compass" className="hover:text-[#14532D]">
                  Qibla Compass
                </a>
                <a href="#islamic-life" className="hover:text-[#14532D]">
                  Salah, Names &amp; Zakat
                </a>
                <a href="#community-posts" className="hover:text-[#14532D]">
                  Community Posts
                </a>
                <a href="#din-ai" className="hover:text-[#14532D]">
                  Din AI Studio
                </a>
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-3">
                Governance &amp; Attribution
              </p>
              <div className="space-y-2 text-xs text-[#44403C]">
                <button
                  type="button"
                  onClick={() => setLegalModal('copyright')}
                  className="block hover:text-[#14532D] hover:underline cursor-pointer text-left"
                >
                  Copyright &amp; Open Audio Licenses
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModal('methodology')}
                  className="block hover:text-[#14532D] hover:underline cursor-pointer text-left"
                >
                  Scholarly Methodology &amp; Privacy
                </button>
                <p className="text-[11px] text-[#78716C] pt-1 leading-relaxed">
                  For personal religious rulings (fatwa), always consult a qualified local scholar or mufti.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#57534E]">
            <p>
              &copy; {new Date().getFullYear()} Al-Noor Sanctuary. All rights reserved. Original sanctuary software &amp; editorial design.
            </p>
            <p>
              Uthmani Script &amp; Public Heritage Recitations credited to their respective open Islamic archives.
            </p>
          </div>
        </div>
      </footer>

      {/* Copyright & Scholarly Methodology Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Sanctuary governance details"
        >
          <div className="bg-white border border-[#E4DFD5] max-w-xl w-full p-6 lg:p-8 shadow-xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EBE6DF]">
              <h3 className="text-2xl font-serif font-semibold text-[#1C1917]">
                {legalModal === 'copyright'
                  ? 'Copyright & Open Archive Attributions'
                  : 'Scholarly Methodology & Privacy Notice'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close modal"
                className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {legalModal === 'copyright' ? (
              <div className="py-5 space-y-3 text-sm text-[#292524] leading-relaxed">
                <p>
                  <strong>Al-Noor Sanctuary Edition:</strong> &copy; {new Date().getFullYear()} Al-Noor Sanctuary. Editorial layout, geometric plates, and software interface protected under standard copyright.
                </p>
                <p>
                  <strong>Quranic Text &amp; Translations:</strong> Arabic Uthmani script and Saheeh International English translation served via AlQuran Cloud and open Tanzil-derived editions for non-commercial educational study.
                </p>
                <p>
                  <strong>Qari Audio Recordings:</strong> Full Surah and verse-by-verse Murattal streams of Abdul Basit, Al-Husary, Al-Minshawi, Alafasy, Al-Ghamdi, and As-Sudais are streamed from copyright-free / open Islamic audio broadcast archives (QuranicAudio &amp; EveryAyah).
                </p>
              </div>
            ) : (
              <div className="py-5 space-y-3 text-sm text-[#292524] leading-relaxed">
                <p>
                  <strong>Authentic References:</strong> Hadith narrations are sourced with narrator and book citations (Sahih al-Bukhari, Sahih Muslim, At-Tirmidhi, Abu Dawud). Din AI cites verse numbers and recognized collections rather than issuing binding legal verdicts.
                </p>
                <p>
                  <strong>Astronomical &amp; Qibla Precision:</strong> Prayer times use MWL solar depression angles (18° Fajr, 17° Isha). Qibla direction uses the exact forward spherical azimuth toward 21.4225241° N, 39.8261818° E.
                </p>
                <p>
                  <strong>Privacy:</strong> Quran bookmarks and Digital Tasbih counts remain stored locally in your browser. GPS coordinates and microphone translation audio are processed solely on-request.
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-[#EBE6DF] flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
