'use client'

import { useEffect, useRef, useState } from 'react'
import { useScrollProgress } from '@/hooks/use-scroll-progress'
import { HUBS, INDIA_PATH, MAP_HEIGHT, MAP_WIDTH, SURAT, project, routePath } from '@/lib/india-geo'

/*
 * A five-act film scrubbed by scroll position.
 *
 * The section is deliberately tall; a sticky child stays pinned for its whole
 * height, and `useScrollProgress` turns that travel into 0 → 1. Each act owns a
 * slice of that range and re-maps it to its own local 0 → 1, so acts can be
 * retimed by editing ACTS alone.
 */

const VB_W = 1000
const VB_H = 620

const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n)

/** Re-map global progress into an act's local 0 → 1. */
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))

/** Ease used for anything that should settle rather than stop dead. */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

const ACTS = [
  {
    id: 'filament',
    start: 0,
    end: 0.18,
    kicker: 'Act I',
    title: 'One filament.',
    body: 'Every order begins as a single continuous strand of polyester, nylon, or viscose — measured in deniers, judged on evenness.',
  },
  {
    id: 'twist',
    start: 0.18,
    end: 0.4,
    kicker: 'Act II',
    title: 'Twisted true.',
    body: 'Plies are drawn together and twisted to a specified turns-per-metre. Too loose and it pills; too tight and it kinks. The tolerance is the craft.',
  },
  {
    id: 'cone',
    start: 0.4,
    end: 0.6,
    kicker: 'Act III',
    title: 'Wound in Surat.',
    body: 'The yarn is wound onto cones on our own floor, weighed, and checked against the lot before it is allowed to leave the building.',
  },
  {
    id: 'journey',
    start: 0.6,
    end: 0.83,
    kicker: 'Act IV',
    title: 'Sent across India.',
    body: 'From Surat the thread travels to every major textile hub in the country — Amritsar to Erode, Bhiwandi to Kolkata.',
  },
  {
    id: 'trust',
    start: 0.83,
    end: 1,
    kicker: 'Act V',
    title: 'Woven into trust.',
    body: 'It becomes fabric in someone else’s mill, under someone else’s name. Four decades of repeat orders is the only review that counts.',
  },
] as const

/**
 * Opacity envelope for an act: fade in at its start, out at its end.
 *
 * The outermost edges are held open — the first act must be solid at p=0 and
 * the last at p=1, otherwise the stage is blank at both ends of the scroll.
 */
function actOpacity(p: number, start: number, end: number, fade = 0.035) {
  const fadeIn = start <= 0 ? 0 : fade
  const fadeOut = end >= 1 ? 0 : fade
  if (p < start - fadeIn || p > end + fadeOut) return 0
  const inN = fadeIn === 0 ? 1 : clamp((p - (start - fadeIn)) / fadeIn)
  const outN = fadeOut === 0 ? 1 : 1 - clamp((p - (end - fadeOut)) / fadeOut)
  return Math.min(inN, outN)
}

/** Build a path by sampling a function of x. */
function samplePath(x0: number, x1: number, steps: number, yAt: (x: number) => number) {
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yAt(x).toFixed(1)}`
  }
  return d
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

/* ------------------------------------------------------------------ acts */

export function ActFilament({ t }: { t: number }) {
  const draw = easeOut(clamp(t / 0.8))
  const yAt = (x: number) => 310 + 20 * Math.sin((x - 60) / 105)
  const d = samplePath(60, 940, 80, yAt)
  const headX = 60 + 880 * draw

  return (
    <g>
      <path
        d={d}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - draw}
        fill="none"
        className="stroke-accent"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {draw > 0.02 && draw < 0.995 && (
        <circle cx={headX} cy={yAt(headX)} r={5} className="fill-accent" />
      )}
    </g>
  )
}

export function ActTwist({ t }: { t: number }) {
  const draw = easeOut(clamp(t / 0.3))
  const tighten = easeOut(clamp((t - 0.2) / 0.8))

  // Strands start far apart and flat, then close in and wind around the axis.
  const amp = 72 - 36 * tighten
  const omega = 0.058 * tighten
  const strands = [0, 1, 2].map((k) => {
    const phase = (k * 2 * Math.PI) / 3
    const yAt = (x: number) => 310 + amp * Math.sin(omega * x + phase)
    return { key: k, d: samplePath(60, 940, 220, yAt) }
  })

  return (
    <g>
      {strands.map(({ key, d }) => (
        <g key={key}>
          {/* Casing in the page colour, so the ply that crosses on top reads
              as passing in front of the ones already drawn. */}
          <path
            d={d}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
            fill="none"
            className="stroke-secondary"
            strokeWidth={10}
            strokeLinecap="round"
          />
          <path
            d={d}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
            fill="none"
            className={key === 1 ? 'stroke-accent' : 'stroke-foreground/55'}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  )
}

export function ActCone({ t }: { t: number }) {
  const build = easeOut(clamp(t / 0.35))
  const wind = clamp((t - 0.25) / 0.75)

  const apexY = 150
  const baseY = 470
  const topR = 20
  const baseR = 82
  const cx = 500

  const halfWidthAt = (y: number) => topR + (baseR - topR) * ((y - apexY) / (baseY - apexY))

  const WRAPS = 30
  const shown = Math.round(wind * WRAPS)
  const wraps = []
  for (let i = 0; i < shown; i++) {
    const y = apexY + 22 + ((baseY - apexY - 30) * i) / (WRAPS - 1)
    const w = halfWidthAt(y)
    wraps.push(
      <path
        key={i}
        d={`M${cx - w},${y} Q${cx},${y + w * 0.34} ${cx + w},${y}`}
        fill="none"
        className={i % 4 === 0 ? 'stroke-accent' : 'stroke-foreground/35'}
        strokeWidth={2}
        strokeLinecap="round"
      />,
    )
  }

  // Feed line running in from the left, into the top of the cone.
  const feedDraw = easeOut(clamp((t - 0.15) / 0.35))

  return (
    <g>
      <path
        d={`M${cx - topR},${apexY} L${cx - baseR},${baseY} A${baseR},${baseR * 0.26} 0 0 0 ${cx + baseR},${baseY} L${cx + topR},${apexY} A${topR},${topR * 0.3} 0 0 0 ${cx - topR},${apexY} Z`}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - build}
        fill="none"
        className="stroke-foreground/70"
        strokeWidth={2}
      />
      <path
        d={samplePath(40, cx - topR, 40, (x) => apexY - 60 + 26 * Math.sin((x - 40) / 60) + 60 * ((x - 40) / (cx - topR - 40)))}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - feedDraw}
        fill="none"
        className="stroke-accent"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {wraps}
    </g>
  )
}

export function ActJourney({ t }: { t: number }) {
  const outline = easeOut(clamp(t / 0.32))
  const surat = clamp((t - 0.26) / 0.14)
  const surats = project(SURAT)

  // Scale the map to sit comfortably in the frame, then centre it.
  const scale = Math.min((VB_H - 30) / MAP_HEIGHT, 1)
  const tx = (VB_W - MAP_WIDTH * scale) / 2
  const ty = (VB_H - MAP_HEIGHT * scale) / 2

  return (
    <g transform={`translate(${tx} ${ty}) scale(${scale})`}>
      <path
        d={INDIA_PATH}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - outline}
        fill="none"
        className="stroke-foreground/55"
        strokeWidth={2 / scale}
        strokeLinejoin="round"
      />

      {HUBS.map((hub, i) => {
        // Routes leave Surat one after another rather than all at once.
        const stagger = 0.36 + (i / HUBS.length) * 0.42
        const local = clamp((t - stagger) / 0.2)
        if (local <= 0) return null
        const p = project(hub.coord)
        return (
          <g key={hub.name}>
            <path
              d={routePath(SURAT, hub.coord)}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - easeOut(local)}
              fill="none"
              className="stroke-accent/70"
              strokeWidth={1.6 / scale}
            />
            <circle cx={p.x} cy={p.y} r={(4 / scale) * easeOut(local)} className="fill-accent" />
          </g>
        )
      })}

      {surat > 0 && (
        <g opacity={surat}>
          <circle cx={surats.x} cy={surats.y} r={(16 / scale) * surat} className="fill-accent/15" />
          <circle cx={surats.x} cy={surats.y} r={7 / scale} className="fill-accent" />
        </g>
      )}
    </g>
  )
}

/**
 * A plain weave, drawn in three passes so the threads genuinely interlace:
 *
 *   1. every warp thread, full length
 *   2. every weft thread, each behind a page-coloured casing that cuts the warp
 *   3. the warp segments that sit *over* the weft, casing first again
 *
 * With warp over weft wherever (row + column) is odd, that yields the
 * over-one-under-one checker of a real plain weave.
 */
export function ActTrust({ t }: { t: number }) {
  const draw = clamp(t / 0.8)
  const x0 = 275
  const x1 = 725
  const y0 = 140
  const y1 = 480
  const COLS = 11
  const ROWS = 8
  const cw = (x1 - x0) / COLS
  const ch = (y1 - y0) / ROWS
  const W = 7
  const CASING = W + 7

  const warpX = (j: number) => x0 + j * cw
  const weftY = (i: number) => y0 + i * ch

  // Warp fills in left-to-right, weft top-to-bottom and slightly behind it.
  const warpAt = (j: number) => easeOut(clamp((draw - (j / COLS) * 0.3) / 0.45))
  const weftAt = (i: number) => easeOut(clamp((draw - 0.18 - (i / ROWS) * 0.3) / 0.45))

  const warp = []
  const weft = []
  const overs = []

  for (let j = 0; j <= COLS; j++) {
    const p = warpAt(j)
    if (p <= 0) continue
    warp.push(
      <line
        key={`warp${j}`}
        x1={warpX(j)}
        y1={y0 - ch / 2}
        x2={warpX(j)}
        y2={y1 + ch / 2}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
        className="stroke-foreground/60"
        strokeWidth={W}
        strokeLinecap="round"
      />,
    )
  }

  for (let i = 0; i <= ROWS; i++) {
    const p = weftAt(i)
    if (p <= 0) continue
    const common = {
      x1: x0 - cw / 2,
      y1: weftY(i),
      x2: x1 + cw / 2,
      y2: weftY(i),
      pathLength: 1,
      strokeDasharray: 1,
      strokeDashoffset: 1 - p,
    }
    weft.push(
      <line key={`weftc${i}`} {...common} className="stroke-secondary" strokeWidth={CASING} />,
      <line
        key={`weft${i}`}
        {...common}
        className="stroke-accent"
        strokeWidth={W}
        strokeLinecap="round"
      />,
    )

    // Warp crossings that belong on top of this weft row.
    for (let j = 0; j <= COLS; j++) {
      if ((i + j) % 2 !== 1) continue
      const q = Math.min(p, warpAt(j))
      if (q <= 0.98) continue
      const common2 = {
        x1: warpX(j),
        y1: weftY(i) - ch / 2,
        x2: warpX(j),
        y2: weftY(i) + ch / 2,
      }
      overs.push(
        <line key={`ovc${i}-${j}`} {...common2} className="stroke-secondary" strokeWidth={CASING} />,
        <line
          key={`ov${i}-${j}`}
          {...common2}
          className="stroke-foreground/60"
          strokeWidth={W}
          strokeLinecap="round"
        />,
      )
    }
  }

  return (
    <g>
      {warp}
      {weft}
      {overs}
    </g>
  )
}

/* ----------------------------------------------------------------- shell */

export function YarnFilm() {
  const outer = useRef<HTMLElement>(null)
  const progress = useScrollProgress(outer)
  const reduced = usePrefersReducedMotion()

  if (reduced) {
    return (
      <section id="process" className="border-t border-border bg-secondary">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">— From fibre to fabric</div>
          <h2 className="mt-4 max-w-3xl font-serif text-4xl leading-tight md:text-5xl">
            One filament, twisted true, wound in Surat, sent across India.
          </h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-5">
            {ACTS.map((act) => (
              <li key={act.id}>
                <div className="font-mono text-xs text-accent">{act.kicker}</div>
                <h3 className="mt-3 font-serif text-xl">{act.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{act.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  return (
    <section
      id="process"
      ref={outer}
      className="relative border-t border-border bg-secondary h-[440vh] md:h-[560vh]"
    >
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
        {/* Act caption */}
        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-6 pt-24 lg:px-10 lg:pt-28">
          <div className="relative h-40 md:h-32">
            {ACTS.map((act) => {
              const o = actOpacity(progress, act.start, act.end)
              if (o <= 0) return null
              return (
                <div key={act.id} className="absolute inset-0" style={{ opacity: o }}>
                  <div className="font-mono text-xs tracking-widest text-accent">{act.kicker}</div>
                  <h2 className="mt-3 font-serif text-3xl leading-tight md:text-5xl">{act.title}</h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
                    {act.body}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Stage */}
        <div className="relative min-h-0 flex-1">
          <svg
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            preserveAspectRatio="xMidYMid meet"
            className="absolute inset-0 h-full w-full"
            aria-hidden
          >
            {ACTS.map((act) => {
              const o = actOpacity(progress, act.start, act.end)
              if (o <= 0) return null
              const t = seg(progress, act.start, act.end)
              return (
                <g key={act.id} opacity={o}>
                  {act.id === 'filament' && <ActFilament t={t} />}
                  {act.id === 'twist' && <ActTwist t={t} />}
                  {act.id === 'cone' && <ActCone t={t} />}
                  {act.id === 'journey' && <ActJourney t={t} />}
                  {act.id === 'trust' && <ActTrust t={t} />}
                </g>
              )
            })}
          </svg>
        </div>

        {/* Scrub bar */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-10 lg:px-10">
          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] tracking-widest text-muted-foreground">
              {String(Math.min(ACTS.length, Math.floor(progress * ACTS.length) + 1)).padStart(2, '0')} / 0
              {ACTS.length}
            </span>
            <div className="h-px flex-1 bg-border">
              <div
                className="h-px bg-accent transition-none"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <span className="sr-only">
        A scroll-driven illustration of the yarn process: a single filament, twisted into plies, wound onto cones in
        Surat, distributed to textile hubs across India, and woven into fabric.
      </span>
    </section>
  )
}
