export function inkFor(name: string) {
  if (name === 'Event Horizon') return '#ff7136';
  if (name === 'Solar Flare') return '#ffc64b';
  return ['#e8accc', '#9dc6fa', '#bfa0fb', '#afd99e', '#ef926b'][hash(name) % 5];
}

function hash(name: string) {
  return Array.from(name).reduce((n, c) => (31 * n + c.charCodeAt(0)) >>> 0, 0);
}

export default function Orbit({ name, prefix = 'poster-' }: { name: string; prefix?: string }) {
  const solar = name === 'Solar Flare';
  const angle = solar || name === 'Event Horizon' ? 0 : (hash(name) % 32) - 8;
  const orange = inkFor(name);
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);

  const white = '#f6eedb';
  const dark = '#141313';
  const stars = [
    [98, 157, 14],
    [565, 115, 24],
    [455, 472, 17],
    [172, 454, 11],
    [648, 273, 10],
    [260, 63, 7],
    [142, 317, 5],
    [522, 414, 6],
    [398, 47, 10],
    [81, 397, 7],
  ];
  return (
    <svg
      width="720"
      height="550"
      style={{ display: 'block', width: '100%', height: 'auto' }}
      viewBox="0 0 720 550"
      fill="none"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g transform={`rotate(${angle} 362 272)`}>
        <defs>
          <clipPath id={prefix + 'disc'}>
            <circle cx="362" cy="272" r="174" />
          </clipPath>
          <clipPath id={prefix + 'horizon'}>
            <rect x="-388" y="0" width="776" height="125" />
          </clipPath>
          <pattern
            id={prefix + 'hatch'}
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(40)"
          >
            <path d="M0 0V4" stroke={white} strokeWidth="2" />
          </pattern>
        </defs>
        {range(150).map((i) => (
          <circle
            key={i}
            cx={18 + ((i * 91.75) % 680)}
            cy={34 + ((i * i * 12.21) % 480)}
            r={i % 4 === 0 ? 1.3 : 0.75}
            fill={white}
            opacity={0.28 + (i % 7) / 11}
          />
        ))}
        {stars.map(([x, y, r]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${r / 20})`}
            d="M0 -24Q2 -2 17 0Q2 2 0 24Q-2 2 -17 0Q-2 -2 0 -24"
            fill={white}
          />
        ))}
        <circle cx="362" cy="272" r="219" stroke={white} opacity=".43" strokeDasharray="2 6" />
        <g transform="translate(362 272) rotate(-23)">
          {range(8).map((i) => (
            <ellipse
              key={i}
              rx={260 + i * 16}
              ry={58 + i * 6}
              stroke={white}
              strokeWidth={i === 1 ? 2 : 1}
              opacity={i === 7 ? 0.45 : 0.8}
            />
          ))}
        </g>
        <circle cx="362" cy="272" r="175" fill={orange} />
        <g clipPath={`url(#${prefix}disc)`}>
          {solar
            ? range(54).map((i) => (
                <path
                  key={i}
                  d="M362 272L357 85H367Z"
                  transform={`rotate(${(i * 360) / 54} 362 272)`}
                  fill={dark}
                />
              ))
            : range(37).map((i) => (
                <path
                  key={i}
                  d={`M155 ${100 + i * 9.5}q207 ${-2 + i * 0.75} 414 0`}
                  stroke={dark}
                  strokeWidth={0.5 + i * 0.21}
                  transform="rotate(-23 362 272)"
                />
              ))}
          <circle cx={solar ? 362 : 379} cy={solar ? 272 : 282} r={solar ? 125 : 147} fill={dark} />
          {solar ? (
            <circle cx="362" cy="272" r="116" fill={orange} />
          ) : (
            <circle cx="363" cy="272" r="174" stroke={orange} strokeWidth="4" />
          )}
        </g>
        <g transform="translate(362 272) rotate(-23)" clipPath={`url(#${prefix}horizon)`}>
          {range(8).map((i) => (
            <ellipse
              key={i}
              rx={260 + i * 16}
              ry={58 + i * 6}
              stroke={i === 1 || i === 2 ? orange : white}
              strokeWidth={i === 1 ? 9 : i === 2 ? 4 : 1.3}
            />
          ))}
        </g>
        <circle cx="584" cy="365" r="38" fill={dark} stroke={white} />
        <circle cx="584" cy="365" r="37" fill={`url(#${prefix}hatch)`} />
        <circle cx="177" cy="111" r="18" fill={orange} />
        <circle cx="90" cy="446" r="5" fill={white} />
      </g>
    </svg>
  );
}
