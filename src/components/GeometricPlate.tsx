interface GeometricPlateProps {
  variant: 'geometric-istighfar' | 'geometric-shield';
  arabicSnippet: string;
}

export function GeometricPlate({ variant, arabicSnippet }: GeometricPlateProps) {
  const isIstighfar = variant === 'geometric-istighfar';
  const points = isIstighfar ? 8 : 12;
  const cx = 200;
  const cy = 150;
  const outerR = 104;
  const innerR = 66;

  const polygons: string[] = [];
  for (let i = 0; i < points; i++) {
    const a1 = (i * 2 * Math.PI) / points;
    const a2 = ((i + 0.5) * 2 * Math.PI) / points;
    const a3 = ((i + 1) * 2 * Math.PI) / points;
    const x1 = cx + outerR * Math.cos(a1);
    const y1 = cy + outerR * Math.sin(a1);
    const x2 = cx + innerR * Math.cos(a2);
    const y2 = cy + innerR * Math.sin(a2);
    const x3 = cx + outerR * Math.cos(a3);
    const y3 = cy + outerR * Math.sin(a3);
    polygons.push(`M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} Z`);
  }

  return (
    <div
      className="relative w-full aspect-[4/3] overflow-hidden border border-[#E4DFD5] bg-gradient-to-br from-[#F7F3EA] via-[#F2ECE0] to-[#EAE2D0] flex items-center justify-center"
      role="img"
      aria-label={isIstighfar ? 'Eight-fold Khatam geometric illumination' : 'Twelve-fold sanctuary rosette'}
    >
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full opacity-90"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`plate-glow-${variant}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#B45309" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#14532D" stopOpacity="0.03" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#plate-glow-${variant})`} />
        <rect
          x="18"
          y="18"
          width="364"
          height="264"
          fill="none"
          stroke="#9A6B2F"
          strokeWidth="0.75"
          strokeOpacity="0.4"
        />
        <rect
          x="24"
          y="24"
          width="352"
          height="252"
          fill="none"
          stroke="#14532D"
          strokeWidth="0.5"
          strokeOpacity="0.25"
        />
        <circle
          cx={cx}
          cy={cy}
          r={outerR + 12}
          fill="none"
          stroke="#9A6B2F"
          strokeWidth="0.75"
          strokeDasharray="3 4"
          strokeOpacity="0.5"
        />
        <circle
          cx={cx}
          cy={cy}
          r={outerR}
          fill="none"
          stroke="#14532D"
          strokeWidth="1"
          strokeOpacity="0.35"
        />
        {polygons.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill={idx % 2 === 0 ? '#14532D' : '#9A6B2F'}
            fillOpacity={idx % 2 === 0 ? '0.05' : '0.07'}
            stroke={idx % 2 === 0 ? '#14532D' : '#9A6B2F'}
            strokeWidth="0.9"
            strokeOpacity="0.45"
          />
        ))}
        <circle
          cx={cx}
          cy={cy}
          r={48}
          fill="#FAF8F4"
          stroke="#9A6B2F"
          strokeWidth="1"
          strokeOpacity="0.65"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-12">
        <span className="font-arabic text-2xl md:text-3xl text-[#1C1917] text-center leading-relaxed">
          {arabicSnippet}
        </span>
      </div>
    </div>
  );
}
