const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2 }

export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden text-ink" data-testid="backdrop">
      <div className="absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-primary/25 blur-3xl" />
      <div className="absolute -bottom-48 -left-40 h-[460px] w-[460px] rounded-full bg-[#e8702a]/12 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 h-[260px] w-[260px] -translate-x-1/2 rounded-full bg-[#129e8c]/8 blur-3xl" />

      <svg className="absolute -right-24 top-24 h-[340px] w-[340px] rotate-[14deg] opacity-[0.07]" viewBox="0 0 200 200">
        <rect x="20" y="10" width="160" height="180" rx="3" {...line} />
        <path d="M20 100h160M40 10v180M160 10v180M40 55h120M40 145h120M100 55v90" {...line} />
      </svg>

      <svg className="absolute -bottom-28 -left-20 h-[420px] w-[420px] -rotate-[9deg] opacity-[0.07]" viewBox="0 0 300 200">
        <rect x="10" y="10" width="280" height="180" rx="4" {...line} />
        <path d="M150 10v180M10 60h45v80H10M290 60h-45v80h45M10 85h18v30H10M290 85h-18v30h18" {...line} />
        <circle cx="150" cy="100" r="30" {...line} />
        <circle cx="150" cy="100" r="2.5" fill="currentColor" />
      </svg>

      <svg className="absolute right-6 top-[58%] h-[150px] w-[190px] opacity-[0.16] md:right-16" viewBox="0 0 190 150">
        <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M18 22l16 16M34 22L18 38M140 96l16 16M156 96l-16 16" />
          <circle cx="40" cy="118" r="9" />
          <circle cx="150" cy="30" r="9" />
          <path d="M38 46c20 34 58 52 96 52" strokeDasharray="2 9" />
          <path d="M126 90l10 8-12 5" />
        </g>
      </svg>

      <svg className="absolute left-[8%] top-[22%] h-6 w-6 opacity-60" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="var(--c-primary)" /></svg>
      <svg className="absolute right-[30%] top-[12%] h-4 w-4 opacity-50" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#e8702a" transform="rotate(18 12 12)" /></svg>
      <svg className="absolute bottom-[18%] right-[12%] h-7 w-7 opacity-50" viewBox="0 0 24 24"><path d="M12 3l9 17H3z" fill="#129e8c" /></svg>
      <svg className="absolute bottom-[34%] left-[6%] h-10 w-16 opacity-40" viewBox="0 0 64 40"><path d="M2 30c10-22 20-22 30 0s20 22 30 0" fill="none" stroke="var(--c-primary)" strokeWidth="5" strokeLinecap="round" /></svg>
      <svg className="absolute left-[46%] top-[78%] h-5 w-5 opacity-40" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#d9487f" strokeWidth="4" /></svg>
    </div>
  )
}
