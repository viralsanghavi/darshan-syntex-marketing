import { cn } from '@/lib/utils'

/**
 * The DS monogram: a sea green block, the letters, and the pair of rules that
 * frame them on the original mark.
 *
 * Swap this for the supplied artwork by replacing the block below with an
 * <Image src="/logo.png" /> — the sizing contract (a square that fills its
 * container) stays the same.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex aspect-square shrink-0 flex-col items-center justify-center gap-[0.12em] bg-accent px-[0.18em] text-accent-foreground',
        className,
      )}
    >
      <span className="h-px w-[0.85em] bg-current opacity-70" />
      <span className="font-serif text-[0.62em] leading-none font-semibold tracking-[-0.02em]">DS</span>
      <span className="h-px w-[0.85em] bg-current opacity-70" />
    </span>
  )
}

/** Mark plus wordmark, for the header and footer. */
export function BrandLockup({
  className,
  markClassName,
  inverted = false,
}: {
  className?: string
  markClassName?: string
  inverted?: boolean
}) {
  return (
    <span className={cn('flex items-center gap-3', className)}>
      <BrandMark className={cn('h-9 text-[2.25rem]', markClassName)} />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-xl tracking-tight">Darshan</span>
        <span
          className={cn(
            'mt-1 text-[9px] uppercase tracking-[0.32em]',
            inverted ? 'text-background/60' : 'text-muted-foreground',
          )}
        >
          Group
        </span>
      </span>
    </span>
  )
}
