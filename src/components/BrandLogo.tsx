interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2 shrink-0 select-none">
      <svg
        width={compact ? 28 : 32}
        height={compact ? 28 : 32}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Geometric map pin body in deep navy */}
        <path
          d="M18 3C11.373 3 6 8.373 6 15C6 22.9 16.05 31.45 17.42 32.61C17.75 32.89 18.25 32.89 18.58 32.61C19.95 31.45 30 22.9 30 15C30 8.373 24.627 3 18 3Z"
          fill="#0F172A"
        />
        {/* Inner network connection lines */}
        <path
          d="M12.2 19.5L18 11.2L23.8 19.5"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.88"
        />
        <line
          x1="12.2"
          y1="19.5"
          x2="23.8"
          y2="19.5"
          stroke="#FFFFFF"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />
        {/* Upward growth arrow in vibrant orange */}
        <path
          d="M18 22.8V11.2M18 11.2L14.2 15M18 11.2L21.8 15"
          stroke="#F97316"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Connecting network nodes */}
        <circle cx="12.2" cy="19.5" r="2.2" fill="#FFFFFF" />
        <circle cx="23.8" cy="19.5" r="2.2" fill="#FFFFFF" />
        <circle cx="18" cy="11.2" r="2.4" fill="#F97316" stroke="#0F172A" strokeWidth="1" />
      </svg>
      <span className="font-display text-[19px] font-extrabold tracking-tight leading-none whitespace-nowrap">
        <span className="text-[#0F172A]">Central</span>
        <span className="text-[#F97316]">AO</span>
      </span>
    </div>
  );
}
