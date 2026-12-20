export function Burst({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      width="32"
      className={className}
      fill="currentColor"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x="28"
          y="1"
          width="8"
          height="62"
          transform={`rotate(${i * 30} 32 32)`}
        />
      ))}
    </svg>
  );
}
export function Underline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 18"
      preserveAspectRatio="none"
      className="underline-ink"
    >
      <path
        d="M3 14Q74 -2 236 6 Q247 8 229 9 Q112 9 6 17Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Callouts() {
  return (
    <>
      <svg
        aria-hidden="true"
        className="hero-arrow left-arrow"
        viewBox="0 0 180 110"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          pathLength={1}
          d="M8 9C17 60 90 89 105 48C115 10 54 21 78 59Q96 92 172 79M151 64L174 79 154 97"
        />
      </svg>
      <svg
        aria-hidden="true"
        className="hero-arrow right-arrow"
        viewBox="0 0 150 106"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path pathLength={1} d="M145 5Q105 101 9 80M32 60 7 80 23 100" />
      </svg>
      <svg
        aria-hidden="true"
        className="rays"
        viewBox="0 0 72 62"
        fill="currentColor"
      >
        <path d="M5 41Q13 1 20 1T23 10L10 44Z M21 47Q54 7 60 16T25 51Z M33 57Q65 42 70 49T35 61Z" />
      </svg>
      <svg
        aria-hidden="true"
        className="spark"
        viewBox="0 0 80 80"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      >
        <path
          d="M30 6 Q31 43 57 47 Q32 47 29 75 Q26 48 4 47Q29 42 30 6Z"
          fill="var(--sun)"
        />
        <path
          d="M62 5Q64 21 76 22Q63 24 62 38Q59 24 48 23Q59 21 62 5Z"
          fill="var(--paper)"
        />
      </svg>
    </>
  );
}
