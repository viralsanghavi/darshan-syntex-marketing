import Image from 'next/image'
import { cn } from '@/lib/utils'

/**
 * Photography in its own colours.
 *
 * This used to be a duotone: images were stripped to luminance and re-tinted
 * with the brand accent so stock photography couldn't drag foreign hues into
 * the palette. That reads as a defect on a yarn site — the product *is* colour,
 * and a tinted skein or portrait is simply a wrong image. Palette discipline is
 * held by the surroundings instead (grey ground, sea green reserved for chrome
 * and CTAs), which leaves photography the only saturated thing on the page.
 */
export function SiteImage({
  src,
  alt,
  className,
  imageClassName,
  fill = true,
  width,
  height,
  priority,
  sizes,
}: {
  src: string
  alt: string
  className?: string
  imageClassName?: string
  fill?: boolean
  width?: number
  height?: number
  priority?: boolean
  sizes?: string
}) {
  return (
    <div className={cn('relative isolate overflow-hidden bg-secondary', className)}>
      <Image
        src={src}
        alt={alt}
        {...(fill ? { fill: true } : { width: width ?? 800, height: height ?? 1000 })}
        priority={priority}
        sizes={sizes}
        className={cn('object-cover', !fill && 'h-full w-full', imageClassName)}
      />
    </div>
  )
}
