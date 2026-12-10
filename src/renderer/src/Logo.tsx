import { useId } from 'react'

/** A marca do app: um balão de fala com um "feito" dentro. Mesmo desenho de scripts/icones. */
export function Logo({ size = 28 }: { size?: number }): React.JSX.Element {
  const gradient = useId()
  return (
    <svg viewBox="48 48 928 928" width={size} height={size} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4C9BFF" />
          <stop offset="1" stopColor="#0A5BE0" />
        </linearGradient>
      </defs>
      <rect x="48" y="48" width="928" height="928" rx="216" fill={`url(#${gradient})`} />
      <path
        fill="#ffffff"
        d="M512 220c-172 0-312 117-312 262 0 80 43 152 111 200l-27 108c-4 17 14 30 29 21l130-77c22 5 45 8 69 8 172 0 312-117 312-260S684 220 512 220z"
      />
      <path
        d="M386 486l90 90 168-176"
        fill="none"
        stroke="#0A5BE0"
        strokeWidth="70"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
