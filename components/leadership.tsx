'use client'

import { useState } from 'react'
import { Reveal } from '@/components/reveal'

type Leader = {
  name: string
  role: string
  photo: string
  credential: string
  bio: string
  focus: string[]
}

const LEADERS: Leader[] = [
  {
    name: 'Darshan Nanavati',
    role: 'Owner & Director',
    photo: '/darshan-nanavati.jpg',
    credential: 'B.Com, Mumbai University · LLB',
    bio: 'With a strong academic foundation in commerce and law, Darshan is the strategic force behind the company. He navigates the complexities of business expansion, legal compliance, and market strategy — ensuring the company remains a reliable, forward-thinking, and ethically grounded partner in a highly competitive market.',
    focus: ['Business expansion', 'Legal & compliance', 'Market strategy'],
  },
  {
    name: 'Vandan Nanavati',
    role: 'Owner & Director',
    photo: '/vandan-nanavati.jpg',
    credential: 'Textile Engineer, SASMIRA Mumbai',
    bio: 'Vandan brings the technical heartbeat to the company. A qualified textile engineer with a deep, scientific understanding of yarn production and synthetic fibres, he leads manufacturing on the factory floor — focusing on technological integration, operational efficiency, and stringent quality control.',
    focus: ['Manufacturing', 'Process engineering', 'Quality control'],
  },
]

/** Photo with a typographic fallback, so a missing file never breaks the layout. */
function Portrait({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false)
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')

  if (failed) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center bg-secondary">
        <span className="font-serif text-6xl text-muted-foreground/40">{initials}</span>
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- needs an onError fallback
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]"
    />
  )
}

export function Leadership() {
  return (
    <section id="leadership" className="border-t border-border bg-secondary/30">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <div className="grid gap-12 md:grid-cols-12">
          <Reveal className="md:col-span-4">
            <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">— Two brothers, one floor</div>
          </Reveal>
          <Reveal className="md:col-span-8" delay={80}>
            <h2 className="font-serif text-balance text-4xl leading-tight md:text-5xl">
              Rooted in the vibrant textile city of Surat, built on two distinct kinds of expertise.
            </h2>
            <p className="mt-6 max-w-2xl leading-relaxed text-muted-foreground">
              Our company was founded on the combined strengths of two brothers who brought their training back to
              their hometown. Together they have built a yarn manufacturing facility defined by quality, compliance,
              and innovation — one running the commercial and legal side, the other the machines.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-px border border-border bg-border md:grid-cols-2">
          {LEADERS.map((leader, i) => (
            <Reveal key={leader.name} delay={i * 120} className="group bg-background">
              <article className="flex h-full flex-col">
                <div className="overflow-hidden">
                  <Portrait src={leader.photo} name={leader.name} />
                </div>
                <div className="flex flex-1 flex-col p-8 lg:p-10">
                  <h3 className="font-serif text-3xl">{leader.name}</h3>
                  <p className="mt-2 text-xs uppercase tracking-[0.2em] text-accent">{leader.role}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{leader.credential}</p>
                  <p className="mt-6 flex-1 leading-relaxed text-muted-foreground">{leader.bio}</p>
                  <ul className="mt-8 flex flex-wrap gap-2">
                    {leader.focus.map((f) => (
                      <li
                        key={f}
                        className="border border-border px-3 py-1 text-[11px] uppercase tracking-widest text-muted-foreground"
                      >
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
