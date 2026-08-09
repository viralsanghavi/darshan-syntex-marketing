import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'

import { BrandLockup, BrandMark } from '@/components/brand-mark'
import { SiteImage } from '@/components/site-image'
import { IndiaNetwork } from '@/components/india-network'
import { Leadership } from '@/components/leadership'
import { Reveal } from '@/components/reveal'
import { SiteHeader } from '@/components/site-header'
import { YarnFilm } from '@/components/yarn-film'

const PRODUCTS = [
  {
    name: 'Polyester',
    num: '01',
    desc: 'Engineered for resilience and consistency. Ideal for performance fabrics, technical weaves, and high-volume production runs.',
    img: '/yarn-cones.jpg',
  },
  {
    name: 'Nylon',
    num: '02',
    desc: 'Strength meets refinement. Superior tensile properties for hosiery, sportswear, and luxury fabrics.',
    img: '/yarn-detail.jpg',
  },
  {
    name: 'Viscose',
    num: '03',
    desc: 'A natural drape with a luxurious hand-feel. Twisted and fancy viscose crafted for premium apparel and home textiles.',
    img: '/yarn-hero.jpg',
  },
]

const COMPANIES = [
  { name: 'Darshan Syntex', focus: 'Synthetic Yarns' },
  { name: 'Darshan Polytex', focus: 'Polyester Specialties' },
  { name: 'Darshan Sizers & Texturisers Pvt. Ltd.', focus: 'Sizing & Texturising' },
]

const CONTACTS = [
  { name: 'Darshan Nanavati', phone: '+91 98241 40405', role: 'Owner & Director · Commercial & Legal' },
  { name: 'Vandan Nanavati', phone: '+91 93768 24481', role: 'Owner & Director · Manufacturing' },
]

export default function Page() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 pt-16 pb-20 lg:px-10 lg:pt-24 lg:pb-28">
          <Reveal className="flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">
            <span className="h-px w-10 bg-accent" />
            Est. Surat · Four decades of craft
          </Reveal>
          <Reveal delay={80}>
            <h1 className="mt-8 font-serif text-balance text-5xl leading-[1.05] tracking-tight md:text-7xl lg:text-[7.5rem]">
              Yarns spun with <em className="italic text-accent">precision</em>, woven with legacy.
            </h1>
          </Reveal>
          <div className="mt-12 grid gap-10 md:grid-cols-12 md:items-end">
            <Reveal delay={160} className="md:col-span-5 md:col-start-7">
              <p className="text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
                The Darshan Group manufactures and trades premium twisted and fancy yarns in polyester, nylon, and
                viscose — engineered in Surat for the refined standards of modern textile applications.
              </p>
            </Reveal>
          </div>
        </div>

        {/* Hero image strip */}
        <div className="relative mx-auto max-w-[100rem] px-6 lg:px-10">
          <SiteImage
            src="/yarn-hero.jpg"
            alt="Cones of premium twisted yarn"
            priority
            sizes="100vw"
            className="aspect-[16/9] w-full md:aspect-[16/7]"
          />
          <div className="absolute -bottom-6 left-6 hidden items-center gap-6 border border-border bg-background px-6 py-4 md:flex lg:left-10">
            <div>
              <div className="font-serif text-3xl">40+</div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Years of expertise</div>
            </div>
            <div className="h-10 w-px bg-border" />
            <div>
              <div className="font-serif text-3xl">3</div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Group companies</div>
            </div>
            <div className="h-10 w-px bg-border" />
            <div>
              <div className="font-serif text-3xl">14</div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Cities served</div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="border-t border-border pt-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-12 lg:px-10 lg:py-32">
          <Reveal className="md:col-span-4">
            <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">— Our Heritage</div>
          </Reveal>
          <Reveal className="md:col-span-8" delay={80}>
            <h2 className="font-serif text-balance text-4xl leading-tight md:text-6xl">
              A distinguished name in the textile industry, rooted in the vibrant heart of Surat.
            </h2>
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              <p className="leading-relaxed text-muted-foreground">
                Our journey reflects a commitment to excellence, innovation, and enduring relationships built on trust
                and quality. Each yarn is developed with precision and care — ensuring superior texture, consistency,
                and performance.
              </p>
              <p className="leading-relaxed text-muted-foreground">
                Backed by over forty years of expertise, our operations are driven by a qualified technical team led by
                a textile engineer, complemented by an experienced and dynamic marketing team.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* The scroll film */}
      <YarnFilm />

      {/* Products */}
      <section id="products" className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">— What we craft</div>
              <h2 className="mt-4 font-serif text-4xl md:text-5xl">Premium yarn portfolio</h2>
            </div>
            <p className="max-w-md text-muted-foreground">
              Twisted and fancy yarns engineered across three signature fibres, each delivering distinct character and
              performance.
            </p>
          </Reveal>

          <div className="mt-16 grid gap-px overflow-hidden border border-border bg-border md:grid-cols-3">
            {PRODUCTS.map((p, i) => (
              <Reveal key={p.name} delay={i * 100} className="bg-background">
                <article className="group relative h-full p-8 transition-colors hover:bg-secondary/60">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted-foreground">{p.num} / 03</span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </div>
                  <SiteImage
                    src={p.img}
                    alt={`${p.name} yarn`}
                    fill={false}
                    width={600}
                    height={750}
                    className="mt-8 aspect-[4/5] w-full"
                    imageClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <h3 className="mt-8 font-serif text-3xl">{p.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities split */}
      <section className="border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-0 md:grid-cols-2">
          <SiteImage
            src="/factory.jpg"
            alt="Darshan Group manufacturing facility"
            sizes="(min-width: 768px) 50vw, 100vw"
            className="aspect-square md:aspect-auto md:min-h-full"
          />
          <div className="flex flex-col justify-center px-6 py-20 lg:px-16">
            <Reveal>
              <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">— End-to-end solutions</div>
              <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
                Technical excellence and market insight, under one roof.
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <ul className="mt-10 divide-y divide-border border-y border-border">
                {[
                  ['Manufacturing', 'In-house production of twisted & fancy yarns'],
                  ['Trading', 'Established supply chains across India and abroad'],
                  ['Engineering', 'SASMIRA-trained technical leadership with deep R&D expertise'],
                  ['Compliance', 'Legal and regulatory rigour built into every contract'],
                ].map(([title, desc]) => (
                  <li key={title} className="grid grid-cols-12 items-baseline gap-4 py-5">
                    <span className="col-span-4 font-serif text-lg md:col-span-3">{title}</span>
                    <span className="col-span-8 text-sm text-muted-foreground md:col-span-9">{desc}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Client network map */}
      <IndiaNetwork />

      {/* Leadership */}
      <Leadership />

      {/* Group Companies */}
      <section id="companies" className="border-t border-border bg-ink text-background">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-background/60">— Our Group</div>
              <h2 className="mt-4 font-serif text-4xl md:text-5xl">Three companies. One legacy.</h2>
            </div>
            <p className="max-w-md text-background/70">
              Each entity within the Darshan Group operates with specialised focus, contributing to a unified standard
              of textile excellence.
            </p>
          </Reveal>

          <div className="mt-16 grid gap-px bg-background/15 md:grid-cols-3">
            {COMPANIES.map((c, i) => (
              <Reveal key={c.name} delay={i * 100} className="bg-ink">
                <div className="h-full p-10 transition-colors hover:bg-background/[0.04]">
                  <span className="font-mono text-xs text-background/60">0{i + 1}</span>
                  <h3 className="mt-8 font-serif text-2xl leading-tight md:text-3xl">{c.name}</h3>
                  <p className="mt-4 text-sm uppercase tracking-widest text-sea-light">{c.focus}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div className="grid gap-12 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">— Get in touch</div>
              <h2 className="mt-4 font-serif text-balance text-5xl leading-tight md:text-6xl">
                Let&apos;s build something <em className="italic text-accent">enduring.</em>
              </h2>
              <p className="mt-8 max-w-md text-muted-foreground">
                Whether you&apos;re sourcing for a collection or partnering on technical development, our team is ready
                to discuss your requirements.
              </p>
            </Reveal>

            <div className="md:col-span-7 md:col-start-6">
              <div className="grid gap-8 sm:grid-cols-2">
                {CONTACTS.map((c, i) => (
                  <Reveal key={c.name} delay={i * 100}>
                    <a
                      href={`tel:${c.phone.replace(/\s/g, '')}`}
                      className="group flex h-full flex-col border border-border bg-secondary/40 p-8 transition-colors hover:border-accent hover:bg-secondary"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-serif text-2xl">{c.name}</h3>
                          <p className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">{c.role}</p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                      </div>
                      <div className="mt-10 flex items-center gap-3 text-base">
                        <Phone className="h-4 w-4 text-accent" />
                        <span className="font-mono">{c.phone}</span>
                      </div>
                    </a>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={200} className="mt-10 border-t border-border pt-8 text-sm text-muted-foreground">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs uppercase tracking-widest">
                      <MapPin className="h-3.5 w-3.5" />
                      Headquarters
                    </div>
                    <div className="mt-2 text-foreground">Surat, Gujarat — India</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs uppercase tracking-widest">
                      <Mail className="h-3.5 w-3.5" />
                      Hours
                    </div>
                    <div className="mt-2 text-foreground">Mon — Sat · 10:00 to 19:00 IST</div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <BrandLockup />
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Darshan Group. Crafted in Surat. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Giant brand mark */}
      <div aria-hidden className="overflow-hidden border-t border-border bg-background">
        <div className="mx-auto flex max-w-[100rem] items-center gap-[3vw] px-6 py-12 lg:px-10">
          <BrandMark className="h-[12vw] text-[12vw]" />
          <div className="font-serif text-[15vw] leading-none tracking-tighter text-foreground/[0.06] select-none">
            Darshan
          </div>
        </div>
      </div>
    </main>
  )
}
