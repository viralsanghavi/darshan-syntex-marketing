'use client'

import { useEffect, useRef, useState } from 'react'
import { HUBS, INDIA_PATH, MAP_VIEWBOX, SURAT, project, routePath } from '@/lib/india-geo'

/**
 * The client-network map. The outline and routes draw themselves once the map
 * scrolls into view; after that it's a static SVG.
 */
export function IndiaNetwork() {
  const ref = useRef<HTMLDivElement>(null)
  const [drawn, setDrawn] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const surat = project(SURAT)

  return (
    <section id="network" className="border-t border-border">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">— Where the yarn goes</div>
            <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
              Supplied to every major textile hub in the country.
            </h2>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              Surat is the origin. From there our yarn reaches weaving, knitting, and processing clusters across
              thirteen cities — the powerloom belts of Maharashtra, the knitting hubs of Tamil Nadu, and the
              furnishing markets of the north and east.
            </p>

            <dl className="mt-10 grid grid-cols-2 gap-px border border-border bg-border">
              <div className="bg-background p-5">
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">Client cities</dt>
                <dd className="mt-2 font-serif text-3xl">{HUBS.length}</dd>
              </div>
              <div className="bg-background p-5">
                <dt className="text-xs uppercase tracking-widest text-muted-foreground">Origin</dt>
                <dd className="mt-2 font-serif text-3xl">Surat</dd>
              </div>
            </dl>

            <ul className="mt-8 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
              {HUBS.map((hub) => (
                <li key={hub.name} className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-accent" />
                  {hub.name}
                </li>
              ))}
            </ul>
          </div>

          <div ref={ref} className="lg:col-span-8">
            <div className="border border-border bg-card p-4 sm:p-8">
              <div className="mb-6 flex items-baseline justify-between gap-4">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Client network mapping — from Surat
                </h3>
              </div>

              <svg
                viewBox={MAP_VIEWBOX}
                className="h-auto w-full"
                role="img"
                aria-label={`Map of India showing client locations in ${HUBS.map((h) => h.name).join(', ')}, all connected to Surat.`}
              >
                <path
                  d={INDIA_PATH}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={drawn ? 0 : 1}
                  fill="none"
                  className="stroke-foreground/45 transition-[stroke-dashoffset] duration-[2200ms] ease-out"
                  strokeWidth={1.6}
                  strokeLinejoin="round"
                />

                {HUBS.map((hub, i) => (
                  <path
                    key={`route-${hub.name}`}
                    d={routePath(SURAT, hub.coord)}
                    pathLength={1}
                    strokeDasharray="0.02 0.02"
                    strokeDashoffset={drawn ? 0 : 1}
                    fill="none"
                    className="stroke-accent/60 transition-[stroke-dashoffset] duration-1000 ease-out"
                    style={{ transitionDelay: `${900 + i * 90}ms` }}
                    strokeWidth={1}
                  />
                ))}

                {HUBS.map((hub, i) => {
                  const p = project(hub.coord)
                  return (
                    <g
                      key={hub.name}
                      className="transition-opacity duration-500"
                      style={{ opacity: drawn ? 1 : 0, transitionDelay: `${1100 + i * 90}ms` }}
                    >
                      <circle cx={p.x} cy={p.y} r={4} className="fill-accent" />
                      <text
                        x={p.x + hub.label.dx}
                        y={p.y + hub.label.dy}
                        textAnchor={hub.label.anchor}
                        className="fill-foreground font-sans text-[11px]"
                      >
                        {hub.name}
                      </text>
                    </g>
                  )
                })}

                {/* Surat: the origin star */}
                <g
                  className="transition-opacity duration-700"
                  style={{ opacity: drawn ? 1 : 0, transitionDelay: '800ms' }}
                >
                  <circle cx={surat.x} cy={surat.y} r={13} className="fill-accent/12" />
                  <path
                    d={starPath(surat.x, surat.y, 9, 4)}
                    className="fill-accent"
                  />
                  <text
                    x={surat.x - 17}
                    y={surat.y + 4}
                    textAnchor="end"
                    className="fill-foreground font-sans text-[11px] font-semibold"
                  >
                    Surat
                  </text>
                </g>
              </svg>

              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-border pt-5 text-[11px] uppercase tracking-widest text-muted-foreground">
                <span className="flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                    <path d={starPath(7, 7, 6.5, 2.9)} className="fill-accent" />
                  </svg>
                  Surat (origin)
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  Client location
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-px w-6 border-t border-dashed border-accent" />
                  Client connection
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Five-pointed star, used for the Surat origin marker. */
function starPath(cx: number, cy: number, outer: number, inner: number) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const angle = (Math.PI / 5) * i - Math.PI / 2
    d += `${i === 0 ? 'M' : 'L'}${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`
  }
  return d + ' Z'
}
