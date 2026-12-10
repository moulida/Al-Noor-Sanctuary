export interface PrayerTimesResult {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  nextName: string;
  nextTime: string;
  countdown: string;
}

export function getHijriDateString(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }
}

export function getGregorianDateString(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const KAABA_COORDS = {
  lat: 21.4225241,
  lng: 39.8261818,
};

// Great-circle initial bearing (forward azimuth) from (lat, lng) toward Kaaba (21.4225241° N, 39.8261818° E)
export function calculateQiblaBearing(lat: number, lng: number): {
  degrees: number;
  exactDegrees: number;
  cardinal: string;
  isAtKaaba: boolean;
} {
  const distanceKm = calculateDistanceToKaabaKm(lat, lng);
  if (distanceKm < 1) {
    return {
      degrees: 0,
      exactDegrees: 0,
      cardinal: 'N',
      isAtKaaba: true,
    };
  }

  const kaabaLat = (KAABA_COORDS.lat * Math.PI) / 180;
  const kaabaLng = (KAABA_COORDS.lng * Math.PI) / 180;
  const userLat = (lat * Math.PI) / 180;
  const userLng = (lng * Math.PI) / 180;

  const dLng = kaabaLng - userLng;
  const y = Math.sin(dLng) * Math.cos(kaabaLat);
  const x =
    Math.cos(userLat) * Math.sin(kaabaLat) -
    Math.sin(userLat) * Math.cos(kaabaLat) * Math.cos(dLng);
  let bearing = (Math.atan2(y, x) * 180) / Math.PI;
  bearing = (bearing + 360) % 360;

  const dirs = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ];
  const cardinal = dirs[Math.round(bearing / 22.5) % 16];
  return {
    degrees: Math.round(bearing),
    exactDegrees: Number(bearing.toFixed(1)),
    cardinal,
    isAtKaaba: false,
  };
}

export function inferDefaultCityIdFromTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const lower = tz.toLowerCase();
    if (lower.includes('dhaka')) return 'dhaka';
    if (lower.includes('karachi') || lower.includes('islamabad') || lower.includes('lahore')) return 'karachi';
    if (lower.includes('jakarta')) return 'jakarta';
    if (lower.includes('kuala_lumpur')) return 'kualalumpur';
    if (lower.includes('istanbul')) return 'istanbul';
    if (lower.includes('cairo')) return 'cairo';
    if (lower.includes('london') || lower.includes('europe/')) return 'london';
    if (lower.includes('america/')) return 'newyork';
    if (lower.includes('riyadh')) return 'makkah';

    const offsetHours = -new Date().getTimezoneOffset() / 60;
    if (offsetHours >= 5.5 && offsetHours <= 6.5) return 'dhaka';
    if (offsetHours >= 4.5 && offsetHours < 5.5) return 'karachi';
    if (offsetHours >= 6.5 && offsetHours < 7.5) return 'jakarta';
    if (offsetHours >= 7.5 && offsetHours <= 9) return 'kualalumpur';
    if (offsetHours <= -4) return 'newyork';
    if (offsetHours >= -1 && offsetHours <= 1.5) return 'london';
    if (offsetHours >= 1.5 && offsetHours < 2.5) return 'cairo';
  } catch {
    // Fallback below
  }
  return 'london';
}

// Astronomical solar prayer time calculation (MWL standard angles: Fajr 18°, Isha 17°, Shafi'i Asr 1)
function toRad(d: number) {
  return (d * Math.PI) / 180;
}
function toDeg(r: number) {
  return (r * 180) / Math.PI;
}

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function formatHourFloat(hours: number): string {
  const normalized = ((hours % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.floor((normalized - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function calculatePrayerTimes(
  lat: number,
  lng: number,
  tzOffset: number,
  now: Date = new Date()
): PrayerTimesResult {
  const jd = julianDay(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const d = jd - 2451545.0;

  const g = (357.529 + 0.98560028 * d) % 360;
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = (q + 1.915 * Math.sin(toRad(g)) + 0.02 * Math.sin(toRad(2 * g))) % 360;
  const e = 23.439 - 0.00000036 * d;

  const RA = toDeg(Math.atan2(Math.cos(toRad(e)) * Math.sin(toRad(L)), Math.cos(toRad(L)))) / 15;
  const decl = toDeg(Math.asin(Math.sin(toRad(e)) * Math.sin(toRad(L))));
  const eqt = q / 15 - ((RA + 24) % 24);

  const dhuhrHour = 12 + tzOffset - lng / 15 - eqt;

  const hourAngle = (angle: number) => {
    const cosH =
      (Math.sin(toRad(angle)) - Math.sin(toRad(lat)) * Math.sin(toRad(decl))) /
      (Math.cos(toRad(lat)) * Math.cos(toRad(decl)));
    const clamped = Math.max(-0.999, Math.min(0.999, cosH));
    return toDeg(Math.acos(clamped)) / 15;
  };

  const fajrHour = dhuhrHour - hourAngle(-18);
  const sunriseHour = dhuhrHour - hourAngle(-0.833);
  const asrAngle = toDeg(Math.atan(1 / (1 + Math.tan(toRad(Math.abs(lat - decl))))));
  const asrHour = dhuhrHour + hourAngle(asrAngle);
  const maghribHour = dhuhrHour + hourAngle(-0.833);
  const ishaHour = dhuhrHour + hourAngle(-17);

  // Determine next prayer relative to current local time at selected city
  const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
  const cityNowHours = ((utcHours + tzOffset) % 24 + 24) % 24;

  const schedule = [
    { name: 'Fajr', hour: ((fajrHour % 24) + 24) % 24 },
    { name: 'Dhuhr', hour: ((dhuhrHour % 24) + 24) % 24 },
    { name: 'Asr', hour: ((asrHour % 24) + 24) % 24 },
    { name: 'Maghrib', hour: ((maghribHour % 24) + 24) % 24 },
    { name: 'Isha', hour: ((ishaHour % 24) + 24) % 24 },
  ];

  let next = schedule.find((p) => p.hour > cityNowHours);
  let diffHours = 0;
  if (next) {
    diffHours = next.hour - cityNowHours;
  } else {
    next = schedule[0];
    diffHours = 24 - cityNowHours + next.hour;
  }

  const totalMins = Math.max(0, Math.round(diffHours * 60));
  const cdH = Math.floor(totalMins / 60);
  const cdM = totalMins % 60;

  return {
    fajr: formatHourFloat(fajrHour),
    sunrise: formatHourFloat(sunriseHour),
    dhuhr: formatHourFloat(dhuhrHour),
    asr: formatHourFloat(asrHour),
    maghrib: formatHourFloat(maghribHour),
    isha: formatHourFloat(ishaHour),
    nextName: next.name,
    nextTime: formatHourFloat(next.hour),
    countdown: `${cdH}h ${String(cdM).padStart(2, '0')}m`,
  };
}

export function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const kaabaLat = toRad(21.4225);
  const kaabaLng = toRad(39.8262);
  const userLat = toRad(lat);
  const userLng = toRad(lng);
  const dLat = kaabaLat - userLat;
  const dLng = kaabaLng - userLng;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(userLat) * Math.cos(kaabaLat) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

