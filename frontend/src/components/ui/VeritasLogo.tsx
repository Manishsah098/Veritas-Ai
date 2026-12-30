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
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 shadow-[0_8px_20px_-6px_rgba(79,70,229,0.5),inset_0_1px_0_rgba(255,255,255,0.35)]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5L4.5 6.2V11.8C4.5 16.5 7.7 20.6 12 21.8C16.3 20.6 19.5 16.5 19.5 11.8V6.2L12 2.5Z"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill="rgba(255,255,255,0.12)"
          />
          <path
            d="M8.8 12.1L11 14.3L15.4 9.7"
            stroke="#ffffff"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="text-[17px] font-semibold tracking-tight text-slate-900">
          VERITAS <span className="text-gradient-brand font-bold">AI</span>
        </span>
      )}
    </span>
  )
}
