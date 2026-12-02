export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="#FCFBF8" stroke="#E2DDD3" strokeWidth="1.5" />
        <path
          d="M9 22L16 9L23 22"
          stroke="#2F523A"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="18.5" r="3.2" fill="#C2413B" />
      </svg>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-tight text-[#292927] whitespace-nowrap">
          Smart UniChoice
        </span>
      )}
    </div>
  );
}
