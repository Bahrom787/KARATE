import Link from "next/link";

/** Знак: энсо (круг, проведённый одним движением кисти) с иероглифом 空. */
export function LogoMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      className={`logo-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="logo-sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C9A86A" stopOpacity="0" />
          <stop offset="0.5" stopColor="#E9D3A4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#C9A86A" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle
        className="enso"
        cx="24"
        cy="24"
        r="19"
        fill="none"
        stroke="#C8102E"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeDasharray="104 16"
        strokeDashoffset="-4"
        transform="rotate(-62 24 24)"
      />
      <circle
        className="sheen"
        cx="24"
        cy="24"
        r="19"
        fill="none"
        stroke="url(#logo-sheen)"
        strokeWidth="1.2"
        strokeDasharray="40 80"
        transform="rotate(-150 24 24)"
      />
      <text
        x="24"
        y="31.5"
        textAnchor="middle"
        fontSize="21"
        fontWeight="600"
        fill="currentColor"
        style={{ fontFamily: "var(--font-jp)" }}
      >
        空
      </text>
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="logo-link flex shrink-0 items-center gap-2.5 rounded-lg pr-1">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="jp text-[0.95rem] font-semibold tracking-[0.12em]">空手道</span>
        <span className="mt-1 text-[0.62rem] font-semibold tracking-[0.28em] text-muted">KARATE-DO</span>
      </span>
      <span className="sr-only">— на главную</span>
    </Link>
  );
}
