export default function MiseLogo({ className = 'h-10 w-10', showText = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Mise logo"
      >
        <defs>
          <linearGradient id="miseGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF7A2F" />
            <stop offset="100%" stopColor="#D94E1F" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#miseGrad)" />
        <path
          d="M19 42H45"
          stroke="#FFF8F0"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M22 42V34C22 27.9249 26.4772 23 32 23C37.5228 23 42 27.9249 42 34V42"
          stroke="#FFF8F0"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="18.5" r="3" fill="#FFE39F" />
        <path
          d="M27 33.5C28.8 31.5 31.2 35.5 33 33.5C34.8 31.5 36.2 33.5 37 33.5"
          stroke="#FFE39F"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      {showText && (
        <div className="text-left">
          <span className="block font-serif text-xl leading-none font-bold tracking-tight text-[#1E1915] dark:text-[#F5EFE6]">
            Mise
          </span>
          <span className="mt-0.5 block text-[11px] font-medium text-[#7D7064] dark:text-[#A89B8E]">
            Prep • Scale • Cook
          </span>
        </div>
      )}
    </div>
  );
}