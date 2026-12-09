interface YoielLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light';
  showMark?: boolean;
  className?: string;
}

export function YoielLogo({
  size = 'md',
  variant = 'dark',
  showMark = true,
  className = '',
}: YoielLogoProps) {
  const markDimensions =
    size === 'lg' ? 'h-11 w-11' : size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';

  const textClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-[0.18em]'
      : size === 'sm'
        ? 'text-base tracking-[0.16em]'
        : 'text-lg tracking-[0.18em]';

  const colorClass = variant === 'light' ? 'text-white' : 'text-[#0B1B3B]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      {showMark && (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className={`${markDimensions} shrink-0`}
        >
          <rect
            x="2"
            y="2"
            width="36"
            height="36"
            rx="10"
            fill={variant === 'light' ? '#FFFFFF' : '#1455D9'}
          />
          <path
            d="M11.5 11.5L20 21.2L28.5 11.5"
            stroke={variant === 'light' ? '#1455D9' : '#FFFFFF'}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 21.2V29.5"
            stroke={variant === 'light' ? '#65B6FF' : '#65B6FF'}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle
            cx="20"
            cy="11.5"
            r="2"
            fill={variant === 'light' ? '#65B6FF' : '#65B6FF'}
          />
        </svg>
      )}
      <span className={`font-display font-extrabold uppercase ${textClass} ${colorClass}`}>
        YOIEL
      </span>
    </span>
  );
}
