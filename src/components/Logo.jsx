/** ดอกคูณ (golden shower) cluster, drawn as simple yellow five-petal flowers on a drooping stem. */
const FLOWERS = [
  [13, 10, 1],
  [26, 12, 0.95],
  [18, 19, 0.9],
  [29, 23, 0.75],
  [16, 28, 0.7],
  [24, 32, 0.55],
]
const BUDS = [
  [19, 37, 1.6],
  [23, 38.5, 1.3],
]

function Flower({ x, y, s }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-3.6" rx="2.6" ry="3.6" fill="#ffe202" stroke="#e0a800" strokeWidth="0.5" transform={`rotate(${a})`} />
      ))}
      <circle r="1.5" fill="#d98c00" />
    </g>
  )
}

export default function Logo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 42" role="img" aria-label="ดอกคูณ">
      <path d="M20 1 C 21 10, 19 20, 21 39" fill="none" stroke="#7cbf4a" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M20 4 C 16 3, 13 5, 12 7 C 15 7, 18 6, 20 4 Z" fill="#5fae3e" />
      <path d="M20 4 C 24 2, 27 3, 29 5 C 26 6, 23 6, 20 4 Z" fill="#5fae3e" />
      {BUDS.map(([x, y, r]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 1.25} fill="#ffe202" stroke="#e0a800" strokeWidth="0.4" />
      ))}
      {FLOWERS.map(([x, y, s]) => (
        <Flower key={`${x}-${y}`} x={x} y={y} s={s} />
      ))}
    </svg>
  )
}
