import { clsx } from 'clsx'

export function VeritasLogo({
  compact = false,
  className,
}: {
  compact?: boolean
  className?: string
}) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-gradient-to-br from-blue-500/20 via-indigo-500/20 to-violet-500/25 shadow-[0_0_24px_-6px_rgba(59,130,246,0.55),inset_0_1px_0_rgba(255,255,255,0.2)]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-blue-300"
        >
          <path
            d="M12 2.5L4.5 6.2V11.8C4.5 16.5 7.7 20.6 12 21.8C16.3 20.6 19.5 16.5 19.5 11.8V6.2L12 2.5Z"
            stroke="url(#veritas-grad)"
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill="rgba(59,130,246,0.12)"
          />
          <path
            d="M8.8 12.1L11 14.3L15.4 9.7"
            stroke="#e0e7ff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="veritas-grad" x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#60a5fa" />
              <stop offset="0.5" stopColor="#818cf8" />
              <stop offset="1" stopColor="#c084fc" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      {!compact && (
        <span className="text-[17px] font-semibold tracking-tight text-white">
          VERITAS{' '}
          <span className="text-gradient-brand font-bold">AI</span>
        </span>
      )}
    </span>
  )
}
