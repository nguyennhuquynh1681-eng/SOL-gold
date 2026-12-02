export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 shrink-0">
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="1.5" y="1.5" width="33" height="33" rx="10" fill="#FFFFFF" stroke="#DDD4C3" strokeWidth="1.5" />
        <rect x="4" y="4" width="28" height="28" rx="7.5" fill="#FCE9E6" />
        <path
          d="M10 25L18 9.5L26 25"
          stroke="#1E6B4B"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="20.5" r="4" fill="#C8433B" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
      {!compact && (
        <div className="leading-none">
          <span className="block font-display text-lg font-bold tracking-tight text-[#1F1E1C] whitespace-nowrap">
            Smart UniChoice
          </span>
          <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#C8433B] mt-0.5 whitespace-nowrap">
            Định hướng xét tuyển
          </span>
        </div>
      )}
    </div>
  );
}
