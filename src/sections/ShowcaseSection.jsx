import React, { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/all'
gsap.registerPlugin(ScrollTrigger)

// bg / fg = the colour the whole screen morphs to while this project is on show
const projects = [
  {
    title: 'Chop Life Shawarma',
    text: 'A shawarma brand that makes the best shawarma in Port Harcourt.',
    img: '/images/project1.png',
    href: 'https://chop-life.com',
    bg: '#ff8a1f',
    fg: '#1a0d05',
  },
  {
    title: 'My Portfolio',
    text: 'My personal portfolio: who I am and what I have built.',
    img: '/images/project2.png',
    href: 'https://mtadevportfolio.netlify.app',
    bg: '#ffe0e7',
    fg: '#2b0f16',
  },
  {
    title: 'Heyboard',
    text: 'A school management system for classes, students and records.',
    img: '/images/project4.png',
    href: 'https://heyboard.business',
    bg: '#140e33',
    fg: '#efeaff',
},
{
    title: 'Nucleus',
    text: 'A crypto website.',
    img: '/images/project3.png',
    href: 'https://minenuwebsite.netlify.app/',
    bg: '#d6e6ff',
    fg: '#0c1f4d',
  },
]

const host = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
const total = projects.length

// A site screenshot inside a little browser window
const BrowserShot = ({ p, className = '' }) => (
  <div
    className={`flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-2xl ${className}`}
  >
    <div className="flex h-9 shrink-0 items-center gap-2 bg-[#f1f1f1] px-4">
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
      <span className="ml-3 truncate rounded-md bg-white px-3 py-0.5 text-xs text-[#555]">
        {host(p.href)}
      </span>
    </div>
    <div className="min-h-0 flex-1 overflow-hidden bg-white">
      <img
        src={p.img}
        alt={p.title}
        className="h-full w-full object-cover object-top transition-[object-position] duration-[2500ms] ease-in-out group-hover:object-bottom"
      />
    </div>
  </div>
)

const ShowcaseSection = () => {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const counterRef = useRef(null)
  const stRef = useRef(null)

  // Visitors who prefer reduced motion get the plain stacked list on every screen size
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const stage = stageRef.current
        const slides = gsap.utils.toArray('.d-slide')
        const shots = gsap.utils.toArray('.d-shot')
        const navs = gsap.utils.toArray('.d-nav')

        // starting state: first project showing, the rest waiting
        gsap.set(slides.slice(1), { opacity: 0, y: 60 })

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: () => '+=' + window.innerHeight * (total - 1),
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: 1 / (total - 1),
              duration: { min: 0.2, max: 0.6 },
              ease: 'power2.inOut',
            },
            onUpdate: (self) => {
              const idx = Math.round(self.progress * (total - 1))
              if (stage.dataset.active === String(idx)) return
              stage.dataset.active = String(idx)
              counterRef.current.textContent = `${idx + 1} / ${total}`
              // only the visible project may receive clicks
              slides.forEach((s, k) => (s.style.pointerEvents = k === idx ? 'auto' : 'none'))
              shots.forEach((s, k) => (s.style.pointerEvents = k === idx ? 'auto' : 'none'))
              navs.forEach((n, k) => (n.style.opacity = k === idx ? '1' : '0.45'))
            },
          },
        })
        stRef.current = tl.scrollTrigger

        for (let i = 1; i < total; i++) {
          const at = i - 1
          // new screenshot wipes up over the old one, which sinks back
          tl.fromTo(
            shots[i],
            { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 10, rotate: 3 },
            { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, rotate: 0, duration: 1 },
            at
          )
            .to(shots[i - 1], { scale: 0.9, yPercent: -4, duration: 1 }, at)
            // the whole screen changes colour
            .to(stage, { backgroundColor: projects[i].bg, color: projects[i].fg, duration: 1 }, at)
            // text swaps
            .to(slides[i - 1], { opacity: 0, y: -60, duration: 0.45 }, at)
            .to(slides[i], { opacity: 1, y: 0, duration: 0.45 }, at + 0.55)
        }
      })

      mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => {
        gsap.utils.toArray('.m-card').forEach((card) => {
          gsap.from(card, {
            y: 80,
            opacity: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: card, start: 'top 90%' },
          })
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  const goTo = (i) => {
    const st = stRef.current
    if (!st) return
    window.scrollTo({
      top: st.start + (st.end - st.start) * (i / (total - 1)),
      behavior: 'smooth',
    })
  }

  return (
    <section ref={sectionRef} id="work" className='my-10'>
      {/* Desktop: pinned stage */}
      {!reduceMotion && (
        <div
          ref={stageRef}
          data-active="0"
          className="relative hidden h-screen w-full overflow-hidden md:block"
          style={{ backgroundColor: projects[0].bg, color: projects[0].fg }}
        >
          <div className="absolute left-[5vw] right-[5vw] top-8 z-20 flex items-center justify-between text-sm font-medium">
            <span>My work</span>
            <span ref={counterRef} className="tabular-nums">
              1 / {total}
            </span>
          </div>

          <div className="grid h-full grid-cols-12 items-center gap-8 px-[5vw]">
            {/* text */}
            <div className="relative col-span-5 h-[60vh]">
              {projects.map((p, i) => (
                <div
                  key={p.title}
                  className="d-slide absolute inset-0 flex flex-col justify-center"
                  style={{ pointerEvents: i === 0 ? 'auto' : 'none' }}
                >
                  <h2 className="text-[clamp(2.5rem,5.2vw,5.5rem)] font-bold leading-[0.95] tracking-tight">
                    {p.title}
                  </h2>
                  <p className="mt-6 max-w-sm text-lg opacity-80">{p.text}</p>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 w-fit rounded-full px-7 py-3 font-semibold transition-transform duration-300 hover:scale-105"
                    style={{ backgroundColor: p.fg, color: p.bg }}
                  >
                    Open live site
                  </a>
                </div>
              ))}
            </div>

            {/* screenshots */}
            <div className="relative col-span-7">
              <div className="relative mx-auto aspect-[16/10] w-full max-w-[880px]">
                {projects.map((p, i) => (
                  <a
                    key={p.title}
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${p.title}`}
                    className="d-shot group absolute inset-0 block"
                    style={{
                      zIndex: i,
                      pointerEvents: i === 0 ? 'auto' : 'none',
                      clipPath: i === 0 ? 'inset(0% 0% 0% 0%)' : undefined,
                    }}
                  >
                    <BrowserShot p={p} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* jump between projects */}
          <div className="absolute bottom-8 left-[5vw] right-[5vw] z-20 flex gap-6 text-sm font-medium">
            {projects.map((p, i) => (
              <button
                key={p.title}
                type="button"
                onClick={() => goTo(i)}
                className="d-nav truncate border-b border-current pb-1 text-left transition-opacity"
                style={{ opacity: i === 0 ? 1 : 0.45 }}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mobile (and reduced motion): stacked cards */}
      <div
        className={`flex flex-col gap-6 px-5 py-16 ${reduceMotion ? 'md:px-[5vw]' : 'md:hidden'}`}
      >
        {projects.map((p) => (
          <a
            key={p.title}
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
            className="m-card group block rounded-3xl p-5"
            style={{ backgroundColor: p.bg, color: p.fg }}
          >
            <div className="aspect-[16/10] w-full">
              <BrowserShot p={p} />
            </div>
            <h3 className="mt-5 text-3xl font-bold leading-tight">{p.title}</h3>
            <p className="mt-2 opacity-80">{p.text}</p>
            <span
              className="mt-5 inline-block rounded-full px-6 py-2.5 font-semibold"
              style={{ backgroundColor: p.fg, color: p.bg }}
            >
              Open live site
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}

export default ShowcaseSection