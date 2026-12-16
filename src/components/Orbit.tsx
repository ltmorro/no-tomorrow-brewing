// All sleeves share a 720 × 450 trim and a horizon 300 units from the top.
const plum = '#211e29',
  paper = '#f3ebd9',
  blue = '#94a9b8',
  sun = '#f56600',
  purple = '#522d80';
const series = [
  'Solar Flare',
  'Event Horizon',
  'Gemini Hazy',
  'Singularity',
  'Gravity Well',
  'Cosmic Dust',
  'Nebula Haze',
  'Supernova',
];
function edition(name: string) {
  const index = series.indexOf(name);
  return index >= 0
    ? index
    : Array.from(name).reduce((v, c) => (31 * v + c.charCodeAt(0)) >>> 0, 0) % series.length;
}
export function inkFor(name: string) {
  return [sun, paper, blue, paper, blue, blue, paper, sun][edition(name)];
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export default function Orbit({ name, prefix = 'poster-' }: { name: string; prefix?: string }) {
  const n = edition(name);
  const background = [paper, plum, blue, paper, plum, plum, blue, paper][n];
  const rule = background === paper ? plum : paper;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 720 450"
      width="1440"
      height="900"
      style={{ display: 'block', width: '100%', height: 'auto' }}
      aria-hidden="true"
    >
      <defs>
        <filter id={prefix + 'noise'} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".76" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <radialGradient id={prefix + 'corona'}>
          <stop offset=".79" stopColor={sun} />
          <stop offset=".812" stopColor={sun} stopOpacity=".48" />
          <stop offset=".88" stopColor={sun} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="720" height="450" fill={background} />
      {n === 0 && (
        <>
          <path fill={sun} d="M132 300A210 210 0 0 1 552 300Z" />
          <g fill="none" stroke={plum} strokeWidth="1.6">
            <path d="M132 300C136 124 352 -34 562 50M132 300C149 154 330 47 492 121M132 300Q180 164 304 122" />
          </g>
          <circle cx="562" cy="50" r="5" fill={purple} />
        </>
      )}
      {n === 1 && (
        <>
          <circle cx="353" cy="230" r="195" fill={`url(#${prefix}corona)`} />
          <circle cx="350" cy="230" r="158" fill={sun} />
          <circle cx="346" cy="231" r="157" fill={plum} />
          <path
            d="M202 294C3 389 103 404 360 253S821 -27 488 134"
            fill="none"
            stroke={paper}
            strokeWidth="1.65"
          />
        </>
      )}
      {n === 2 && (
        <>
          <circle cx="295" cy="189" r="135" fill={paper} />
          <circle cx="425" cy="231" r="135" fill={plum} />
          <path d="M328 100A135 135 0 0 1 392 320 135 135 0 0 1 328 100" fill={purple} />
          <ellipse
            cx="360"
            cy="210"
            rx="295"
            ry="46"
            transform="rotate(17 360 210)"
            fill="none"
            stroke={paper}
            strokeWidth="2"
          />
        </>
      )}
      {n === 3 && (
        <>
          <path d="M237 300a123 123 0 0 1 246 0Z" fill={sun} />
          <path d="M90 300a270 270 0 0 1 540 0" fill="none" stroke={blue} strokeWidth="2" />
          <circle cx="555" cy="113" r="10" fill={plum} />
        </>
      )}
      {n === 4 && (
        <>
          <circle cx="355" cy="200" r="144" fill={blue} />
          <circle cx="385" cy="187" r="146" fill={plum} />
          {range(9).map((i) => (
            <ellipse
              key={i}
              cx="367"
              cy={288 + i * 7}
              rx={258 - i * 19}
              ry={64 - i * 5}
              fill="none"
              stroke={paper}
            />
          ))}
        </>
      )}
      {n === 5 && (
        <>
          <circle cx="352" cy="198" r="122" fill={purple} />
          {range(180).map((i) => (
            <circle
              key={i}
              cx={350 + Math.sin(i * 3) * i * 1.8}
              cy={222 + Math.cos(2 * i) * i}
              r={1 + (i % 4)}
              fill={i % 5 ? paper : sun}
            />
          ))}
        </>
      )}
      {n === 6 && (
        <>
          <path d="M160 300a200 200 0 0 1 400 0Z" fill={plum} />
          {range(13).map((i) => (
            <path key={i} d={`M80 ${292 - i * 11}h560`} stroke={blue} strokeWidth={9 - i * 0.65} />
          ))}
          <circle cx="502" cy="114" r="56" fill={paper} />
        </>
      )}
      {n === 7 && (
        <>
          {range(68).map((i) => (
            <path
              key={i}
              d={`M360 188v-${110 + (i % 5) * 13}`}
              transform={`rotate(${(i * 360) / 68} 360 188)`}
              stroke={sun}
              strokeWidth="3"
            />
          ))}
          <circle cx="360" cy="188" r="82" fill={plum} />
        </>
      )}
      <path d="M0 300H720" stroke={rule} strokeWidth="2" />
      <rect
        width="720"
        height="450"
        filter={`url(#${prefix}noise)`}
        opacity=".17"
        style={{ mixBlendMode: 'overlay' }}
      />
    </svg>
  );
}
