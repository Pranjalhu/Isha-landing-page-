// Built-in Isha logo (camera with a heart). Used when no logo is uploaded in admin.
export function IshaLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" role="img" aria-label="Isha Photo Studio">
      <defs>
        <linearGradient id="isha-pv" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff2e93" />
          <stop offset="1" stopColor="#7b3cff" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="100" fill="url(#isha-pv)" />
      <g transform="translate(100 86)" fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round">
        <rect x="-44" y="-30" width="88" height="62" rx="16" />
        <path d="M-16,-30 l6,-11 h20 l6,11" />
        <circle r="18" />
      </g>
      <path d="M100 79 c-4-6-13-4-12 3 c1 5 7 8 12 12 c5-4 11-7 12-12 c1-7-8-9-12-3z" fill="#fff" />
      <text x="100" y="158" textAnchor="middle" fontFamily="var(--f-sans), system-ui, sans-serif" fontWeight="800" fontSize="30" fill="#fff" letterSpacing="1">isha</text>
    </svg>
  );
}
