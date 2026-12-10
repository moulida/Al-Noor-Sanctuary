import { useEffect, useRef, useState } from 'react';
import {
  Compass,
  MapPin,
  Navigation,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { WORLD_CITIES } from '../data/islamicData';
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  KAABA_COORDS,
} from '../utils/islamicUtils';

interface QiblaCompassSectionProps {
  activeLocation: {
    name: string;
    lat: number;
    lng: number;
    tzOffset: number;
  };
  selectedCityId: string;
  isCustomGps: boolean;
  gpsFeedback: string | null;
  onSelectCity: (cityId: string) => void;
  onUseMyLocation: () => void;
}

const SANCTUARY_WAYPOINTS = [
  { href: '#kalimas', title: 'Six Kalimas', detail: 'Arabic, English & voice articulation' },
  { href: '#recitations', title: 'Qari Recitations & Tajwid', detail: '6 copyright-free masters & pronunciation rules' },
  { href: '#quran', title: 'Holy Quran & PDF', detail: '114 Surahs online reader & direct PDF' },
  { href: '#hadith', title: 'Hadith Library', detail: 'Authenticated prophetic traditions' },
  { href: '#science-islam', title: 'Science & Islam', detail: 'Quranic signs & Golden Age Muslim scientists' },
  { href: '#islamic-life', title: 'Salah, Adhkar, Names & Wudu', detail: 'Raka’at guide, Tasbih, Seerah & Zakat' },
  { href: '#din-ai', title: 'Din AI Studio', detail: 'Scholarly chat, live translation & deep research' },
];

export function QiblaCompassSection({
  activeLocation,
  selectedCityId,
  isCustomGps,
  gpsFeedback,
  onSelectCity,
  onUseMyLocation,
}: QiblaCompassSectionProps) {
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [sensorNote, setSensorNote] = useState<string | null>(null);
  const receivedAbsoluteRef = useRef<boolean>(false);

  const qibla = calculateQiblaBearing(activeLocation.lat, activeLocation.lng);
  const distanceKm = calculateDistanceToKaabaKm(activeLocation.lat, activeLocation.lng);
  const distanceMiles = Math.round(distanceKm * 0.621371);

  // Relative clockwise turn needed from current heading to face Qibla
  const rawDiff = ((qibla.degrees - deviceHeading) % 360 + 360) % 360;
  const signedDiff = rawDiff > 180 ? rawDiff - 360 : rawDiff;
  const isAligned = qibla.isAtKaaba || Math.abs(signedDiff) <= 5;

  useEffect(() => {
    if (!sensorActive) return;
    receivedAbsoluteRef.current = false;

    const getScreenOrientationOffset = (): number => {
      try {
        return window.screen?.orientation?.angle ?? 0;
      } catch {
        return 0;
      }
    };

    const handleAbsoluteOrientation = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as unknown as { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number' && !Number.isNaN(webkitHeading)) {
        receivedAbsoluteRef.current = true;
        setDeviceHeading(((Math.round(webkitHeading) % 360) + 360) % 360);
        return;
      }

      const isAbsolute =
        event.type === 'deviceorientationabsolute' ||
        (event as unknown as { absolute?: boolean }).absolute === true;

      if (isAbsolute && typeof event.alpha === 'number' && !Number.isNaN(event.alpha)) {
        receivedAbsoluteRef.current = true;
        // W3C alpha is counter-clockwise from North; clockwise compass heading is (360 - alpha) + screen offset
        const screenOffset = getScreenOrientationOffset();
        const clockwiseHeading = (360 - event.alpha + screenOffset) % 360;
        setDeviceHeading(((Math.round(clockwiseHeading) % 360) + 360) % 360);
      }
    };

    window.addEventListener(
      'deviceorientationabsolute',
      handleAbsoluteOrientation as EventListener,
      true
    );
    window.addEventListener('deviceorientation', handleAbsoluteOrientation, true);

    const checkTimer = setTimeout(() => {
      if (!receivedAbsoluteRef.current) {
        setSensorActive(false);
        setSensorNote(
          'No calibrated magnetometer / true-North compass sensor detected on this device or browser. Use North-Up mode (0° N) or select your facing direction below.'
        );
      }
    }, 1500);

    return () => {
      clearTimeout(checkTimer);
      window.removeEventListener(
        'deviceorientationabsolute',
        handleAbsoluteOrientation as EventListener,
        true
      );
      window.removeEventListener('deviceorientation', handleAbsoluteOrientation, true);
    };
  }, [sensorActive]);

  async function toggleCompassSensor() {
    setSensorNote(null);
    if (sensorActive) {
      setSensorActive(false);
      return;
    }

    const DeviceOrientationAny = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof DeviceOrientationAny?.requestPermission === 'function') {
      try {
        const result = await DeviceOrientationAny.requestPermission();
        if (result !== 'granted') {
          setSensorNote(
            'Compass sensor permission was declined. Use the facing presets or manual dial below.'
          );
          return;
        }
      } catch {
        setSensorNote(
          'Could not access motion sensor. Use the facing presets or manual dial below.'
        );
        return;
      }
    }

    if (!('DeviceOrientationEvent' in window)) {
      setSensorNote(
        'Live compass sensor unavailable on this browser. Keep North-Up (0° N) or rotate to match the direction you are facing.'
      );
      return;
    }

    setSensorActive(true);
    setSensorNote('Calibrating true-North orientation sensor...');
  }

  // SVG tick marks & labels positioned in true North-Up coordinates, rotated by -deviceHeading
  const ticks = Array.from({ length: 72 }, (_, idx) => {
    const deg = idx * 5;
    const isMajor = deg % 30 === 0;
    const rad = ((deg - 90) * Math.PI) / 180;
    const rOuter = 132;
    const rInner = isMajor ? 118 : 125;
    return {
      x1: 160 + rInner * Math.cos(rad),
      y1: 160 + rInner * Math.sin(rad),
      x2: 160 + rOuter * Math.cos(rad),
      y2: 160 + rOuter * Math.sin(rad),
      isMajor,
    };
  });

  return (
    <section
      id="qibla-compass"
      className="py-20 border-t border-[#E4DFD5] bg-[#F4F1EA]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E4DFD5]">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#57534E] mb-3">
              Qibla Navigation &amp; Sanctuary Wayfinder
            </p>
            <h2 className="text-3xl lg:text-5xl font-serif font-semibold text-[#1C1917] tracking-tight">
              Precision Qibla Compass &amp; Site Navigator
            </h2>
          </div>
          <p className="text-sm lg:text-base text-[#57534E] max-w-md leading-relaxed">
            Calibrated spherical great-circle azimuth toward the Sacred Kaaba in Makkah, paired with a quick waypoint index across Al-Noor Sanctuary.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10 items-stretch">
          {/* Left: Interactive 360° Qibla Compass */}
          <div className="lg:col-span-7 bg-white border border-[#E4DFD5] p-6 lg:p-10 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EBE6DF]">
              <div>
                <p className="text-xs text-[#57534E] font-mono tabular-nums">
                  {activeLocation.lat.toFixed(4)}° N, {activeLocation.lng.toFixed(4)}° E
                </p>
                <h3 className="text-2xl font-serif font-semibold text-[#1C1917] mt-1">
                  {activeLocation.name}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Choose city for Qibla compass"
                  value={isCustomGps ? 'custom' : selectedCityId}
                  onChange={(e) => onSelectCity(e.target.value)}
                  className="px-3 py-2 text-xs font-medium border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917]"
                >
                  {isCustomGps && <option value="custom">GPS: {activeLocation.name}</option>}
                  {WORLD_CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}, {c.country}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={onUseMyLocation}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E4DFD5] bg-[#FAF8F4] hover:bg-[#EFECE6] text-[#1C1917] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#14532D]" />
                  Detect GPS
                </button>

                <button
                  type="button"
                  onClick={toggleCompassSensor}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sensorActive
                      ? 'bg-[#14532D] text-[#FAF8F4]'
                      : 'bg-[#F2EFE9] text-[#1C1917] hover:bg-[#E7E2D8]'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  {sensorActive ? 'Sensor Active' : 'Enable Live Sensor'}
                </button>
              </div>
            </div>

            {(sensorNote || gpsFeedback) && (
              <div className="mt-4 space-y-2">
                {gpsFeedback && (
                  <p className="text-xs text-[#78350F] bg-[#9A6B2F]/10 border border-[#9A6B2F]/25 px-3 py-2">
                    {gpsFeedback}
                  </p>
                )}
                {sensorNote && (
                  <p className="text-xs text-[#57534E] bg-[#FAF8F4] border border-[#EBE6DF] px-3 py-2">
                    {sensorNote}
                  </p>
                )}
              </div>
            )}

            {/* Compass Dial SVG */}
            <div className="py-8 flex flex-col items-center">
              <div className="relative w-72 h-72 sm:w-80 sm:h-80">
                {/* Fixed top reference pointer showing current facing heading */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#57534E] mb-0.5 whitespace-nowrap">
                    Facing {deviceHeading}°
                  </span>
                  <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[9px] border-t-[#1C1917]" />
                </div>

                <svg
                  viewBox="0 0 320 320"
                  className="w-full h-full"
                  role="img"
                  aria-label={
                    qibla.isAtKaaba
                      ? 'At the Sacred Mosque in Makkah'
                      : `Qibla compass pointing ${qibla.exactDegrees} degrees ${qibla.cardinal}`
                  }
                >
                  <g transform={`rotate(${-deviceHeading} 160 160)`}>
                    <circle
                      cx="160"
                      cy="160"
                      r="146"
                      fill="#FAF8F4"
                      stroke={isAligned ? '#14532D' : '#D6CEBE'}
                      strokeWidth={isAligned ? '2.5' : '1.5'}
                    />
                    <circle
                      cx="160"
                      cy="160"
                      r="112"
                      fill="none"
                      stroke="#EBE6DF"
                      strokeWidth="1"
                    />
                    {ticks.map((t, i) => (
                      <line
                        key={i}
                        x1={t.x1}
                        y1={t.y1}
                        x2={t.x2}
                        y2={t.y2}
                        stroke={t.isMajor ? '#57534E' : '#C7BFB1'}
                        strokeWidth={t.isMajor ? '1.5' : '0.8'}
                      />
                    ))}

                    {/* Cardinal & Intercardinal Directions */}
                    <text
                      x="160"
                      y="38"
                      textAnchor="middle"
                      className="fill-[#9A3412] text-xs font-mono font-semibold"
                    >
                      N
                    </text>
                    <text
                      x="246"
                      y="76"
                      textAnchor="middle"
                      className="fill-[#78716C] text-[10px] font-mono"
                    >
                      NE
                    </text>
                    <text
                      x="284"
                      y="164"
                      textAnchor="middle"
                      className="fill-[#57534E] text-xs font-mono font-semibold"
                    >
                      E
                    </text>
                    <text
                      x="246"
                      y="252"
                      textAnchor="middle"
                      className="fill-[#78716C] text-[10px] font-mono"
                    >
                      SE
                    </text>
                    <text
                      x="160"
                      y="290"
                      textAnchor="middle"
                      className="fill-[#57534E] text-xs font-mono font-semibold"
                    >
                      S
                    </text>
                    <text
                      x="74"
                      y="252"
                      textAnchor="middle"
                      className="fill-[#78716C] text-[10px] font-mono"
                    >
                      SW
                    </text>
                    <text
                      x="36"
                      y="164"
                      textAnchor="middle"
                      className="fill-[#57534E] text-xs font-mono font-semibold"
                    >
                      W
                    </text>
                    <text
                      x="74"
                      y="76"
                      textAnchor="middle"
                      className="fill-[#78716C] text-[10px] font-mono"
                    >
                      NW
                    </text>

                    {/* Qibla Bearing Needle */}
                    {!qibla.isAtKaaba && (
                      <g transform={`rotate(${qibla.exactDegrees} 160 160)`}>
                        <line
                          x1="160"
                          y1="160"
                          x2="160"
                          y2="56"
                          stroke="#14532D"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        <polygon points="160,40 152,58 168,58" fill="#14532D" />
                        <line
                          x1="160"
                          y1="160"
                          x2="160"
                          y2="225"
                          stroke="#C7BFB1"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                        {/* Kaaba Sanctuary Marker */}
                        <rect
                          x="151"
                          y="64"
                          width="18"
                          height="18"
                          rx="2"
                          fill="#1C1917"
                          stroke="#B45309"
                          strokeWidth="2"
                        />
                        <line
                          x1="151"
                          y1="70"
                          x2="169"
                          y2="70"
                          stroke="#D97706"
                          strokeWidth="1.5"
                        />
                      </g>
                    )}

                    <circle
                      cx="160"
                      cy="160"
                      r="8"
                      fill="#14532D"
                      stroke="#FAF8F4"
                      strokeWidth="2"
                    />
                  </g>
                </svg>
              </div>

              {/* Alignment Status */}
              <div className="mt-5 text-center">
                {qibla.isAtKaaba ? (
                  <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D]">
                    <CheckCircle2 className="w-4 h-4" />
                    Inside Sacred Mosque Precinct, Makkah (0 km from Kaaba)
                  </p>
                ) : isAligned ? (
                  <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D]">
                    <CheckCircle2 className="w-4 h-4" />
                    Aligned with Qibla ({qibla.exactDegrees}° {qibla.cardinal} from True North)
                  </p>
                ) : (
                  <p className="text-sm text-[#57534E]">
                    From your heading ({deviceHeading}°), turn{' '}
                    <span className="font-mono tabular-nums font-medium text-[#1C1917]">
                      {Math.abs(Math.round(signedDiff))}°{' '}
                      {signedDiff > 0 ? 'Clockwise (Right)' : 'Counter-clockwise (Left)'}
                    </span>{' '}
                    to face Qibla ({qibla.exactDegrees}° {qibla.cardinal})
                  </p>
                )}
              </div>

              {/* Facing Presets & Manual Dial Slider */}
              <div className="w-full max-w-md mt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {[
                    { label: 'North-Up (0°)', deg: 0 },
                    { label: 'East (90°)', deg: 90 },
                    { label: 'South (180°)', deg: 180 },
                    { label: 'West (270°)', deg: 270 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setSensorActive(false);
                        setDeviceHeading(preset.deg);
                      }}
                      className={`px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        deviceHeading === preset.deg
                          ? 'bg-[#14532D] text-[#FAF8F4] border-[#14532D]'
                          : 'bg-[#FAF8F4] text-[#57534E] border-[#E4DFD5] hover:text-[#1C1917]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                  {!qibla.isAtKaaba && (
                    <button
                      type="button"
                      onClick={() => {
                        setSensorActive(false);
                        setDeviceHeading(qibla.degrees);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-[#14532D]/40 text-[#14532D] hover:bg-[#14532D]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Snap to Qibla
                    </button>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-[#57534E] mb-1">
                    <span>Fine-Tune Facing Heading (True North = 0°)</span>
                    <span className="font-mono tabular-nums">{deviceHeading}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={359}
                    value={deviceHeading}
                    onChange={(e) => {
                      setSensorActive(false);
                      setDeviceHeading(Number(e.target.value));
                    }}
                    aria-label="Adjust current facing compass heading"
                    className="w-full accent-[#14532D] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Metrics Footer */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[#EBE6DF] text-center">
              <div>
                <p className="text-xs text-[#57534E]">True North Bearing</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#14532D] mt-0.5">
                  {qibla.isAtKaaba ? 'At Kaaba' : `${qibla.exactDegrees}° ${qibla.cardinal}`}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#57534E]">Distance to Makkah</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#1C1917] mt-0.5">
                  {distanceKm.toLocaleString()} km
                </p>
              </div>
              <div>
                <p className="text-xs text-[#57534E]">Imperial Distance</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#1C1917] mt-0.5">
                  {distanceMiles.toLocaleString()} mi
                </p>
              </div>
            </div>
          </div>

          {/* Right: Sanctuary Navigation Wayfinder */}
          <div className="lg:col-span-5 bg-white border border-[#E4DFD5] p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#EBE6DF]">
                <Compass className="w-5 h-5 text-[#14532D]" />
                <h3 className="text-2xl font-serif font-semibold text-[#1C1917]">
                  Sanctuary Wayfinder
                </h3>
              </div>
              <p className="text-sm text-[#57534E] mt-3 leading-relaxed">
                Navigate directly to any chapter of Al-Noor Sanctuary from this compass index.
              </p>

              <div className="divide-y divide-[#EBE6DF] mt-5">
                {SANCTUARY_WAYPOINTS.map((item, idx) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="py-3.5 flex items-center justify-between gap-4 group hover:bg-[#FAF8F4] px-2 -mx-2 transition-colors"
                  >
                    <div>
                      <p className="text-base font-serif font-semibold text-[#1C1917] group-hover:text-[#14532D] transition-colors">
                        <span className="font-mono text-xs text-[#9A6B2F] mr-2.5">
                          0{idx + 1}
                        </span>
                        {item.title}
                      </p>
                      <p className="text-xs text-[#57534E] mt-0.5">{item.detail}</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#78716C] group-hover:text-[#14532D] shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-5 mt-5 border-t border-[#EBE6DF]">
              <p className="text-xs text-[#57534E] leading-relaxed">
                Kaaba Sanctuary Reference: {KAABA_COORDS.lat}° N, {KAABA_COORDS.lng}° E · Spherical forward azimuth measured clockwise from True North.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
