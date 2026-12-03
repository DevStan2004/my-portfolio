import React from 'react'
import { words } from '../constants'
import Button from '../components/Button'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { SplitText } from 'gsap/all'
import AnimatedCounter from '../components/AnimatedCounter'

gsap.registerPlugin(SplitText)

// true  = me.png has NO background (transparent cutout), it blends straight into the page
// false = me.png is a normal photo with a background, it gets a rounded frame instead
const CUTOUT = true

// where each floating tech chip sits around the photo
// phone: tucked inside the photo edges. md and up: they hang slightly outside
const chipPositions = [
  'left-1 top-[10%] md:-left-6',
  'right-1 top-[20%] md:-right-4',
  'left-1 bottom-[26%] md:-left-10',
  'right-1 bottom-[12%] md:-right-8 hidden sm:flex',
]

// the sliding words, with the first one repeated at the end so the loop is seamless
const slideWords = [...words, words[0]]

const Hero = () => {
  useGSAP(() => {
    const animatedText = new SplitText('.animate-text')
    gsap.from(animatedText.lines, {
      y: 100,
      opacity: 0,
      duration: 2,
      stagger: 0.02,
      ease: 'power3.inOut',
    })

    // the sliding window comes in with the headline
    gsap.from('.word-slide', {
      y: 100,
      opacity: 0,
      duration: 2,
      ease: 'power3.inOut',
    })

    // sliding words: only the current word is ever visible, the others are faded out
    const items = gsap.utils.toArray('.word-item')
    const steps = items.length
    const slide = gsap.timeline({ repeat: -1, delay: 2 })
    slide.set('.word-track', { yPercent: 0 })
    slide.set(items, { opacity: (i) => (i === 0 ? 1 : 0) })
    for (let i = 1; i < steps; i++) {
      const t = '+=' + 1.4
      slide
        .to(items[i - 1], { opacity: 0, duration: 0.3, ease: 'power1.in' }, t)
        .to(
          '.word-track',
          { yPercent: -(100 / steps) * i, duration: 0.6, ease: 'power3.inOut' },
          '<'
        )
        .to(items[i], { opacity: 1, duration: 0.3, ease: 'power1.out' }, '<0.3')
    }

    // photo rises in after the text starts
    gsap.from('.hero-photo', {
      y: 60,
      opacity: 0,
      scale: 0.95,
      duration: 1.4,
      delay: 0.3,
      ease: 'power3.out',
    })

    // chips pop in, then gently bob (transform only, so it stays smooth)
    gsap.from('.float-chip', {
      scale: 0,
      opacity: 0,
      duration: 0.6,
      delay: 1,
      stagger: 0.12,
      ease: 'back.out(2)',
    })
    gsap.to('.float-chip', {
      y: -12,
      duration: 2.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      stagger: { each: 0.4, from: 'random' },
    })
  })

  return (
    <section id="hero" className="relative overflow-hidden">
      <div className="absolute top-0 left-0 z-10">
        <img src="/images/bg.png" alt="background" />
      </div>

      <div className="relative z-20 flex flex-col items-center gap-12 px-5 pb-12 pt-28 xl:min-h-dvh xl:flex-row xl:gap-20 xl:px-0 xl:pb-0 xl:pt-20">
        {/* Left: Hero content */}
        <header className="flex w-full flex-col justify-center md:px-20 xl:w-[55%]">
          <div className="flex flex-col gap-7">
            <div className="hero-text">
              {/* "Shaping" and the sliding word share one row and one centre line */}
              <h1
                className="md:text-5xl text-3xl"
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: '0.3em',
                }}
              >
                <span className="animate-text">Shaping</span>
                {/* window exactly one word tall (sized in em, so it follows the font size) */}
                <span
                  className="word-slide relative block h-[1.3em] overflow-hidden"
                  style={{ clipPath: 'inset(0)' }}
                >
                  <span className="word-track block">
                    {slideWords.map((word, index) => (
                      <span
                        key={index}
                        className="word-item flex h-[1.3em] items-center gap-[0.25em] leading-none"
                      >
                        <img
                          src={word.imgPath}
                          alt={word.text}
                          className="size-[0.8em] shrink-0 rounded-full bg-white-50 p-[0.12em]"
                        />
                        <span className="whitespace-nowrap">{word.text}</span>
                      </span>
                    ))}
                  </span>
                </span>
              </h1>
              <h1 className="animate-text text-3xl md:text-5xl">into Real Projects</h1>
              <h1 className="animate-text text-3xl md:text-5xl">that Deliver Results</h1>
            </div>
            <p className="text-white-50 md:text-xl relative z-10 pointer-events-none">
              Hi, I'm Stanley, a Frontend Developer with 2 years experience of hands on building
              mobile first, user friendly web applications using Next js, React Js, TypeScript and
              Tailwind CSS
            </p>
            <Button
              className="md:w-80 md:h-16 w-60 h-12"
              id="button"
              text="See my Work"
            />
          </div>
        </header>

        {/* Right: Photo (replaces the 3D model) */}
        <figure className="relative flex w-full items-end justify-center xl:h-[80vh] xl:w-[45%]">
          {/* soft glow behind the photo: a plain gradient, no blur filter, so it costs nothing */}
          <div
            className="pointer-events-none absolute bottom-0 left-1/2 aspect-square w-[85%] -translate-x-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(124,92,255,0.35) 0%, rgba(124,92,255,0) 70%)',
            }}
          />

          <div className="hero-photo relative w-[72vw] max-w-[340px] md:max-w-[420px] xl:h-full xl:w-auto xl:max-w-none">
            <img
              src="/me.png"
              alt="Stanley, Frontend Developer"
              width={800}
              height={1000}
              fetchPriority="high"
              className={
                CUTOUT
                  ? 'h-auto w-full object-contain object-bottom xl:h-full xl:w-auto'
                  : 'h-auto w-full rounded-3xl border border-white/10 object-cover shadow-2xl xl:h-full xl:w-auto'
              }
              // fades the bottom edge into the page so it never looks pasted on
              style={
                CUTOUT
                  ? {
                      WebkitMaskImage:
                        'linear-gradient(to bottom, black 80%, transparent 100%)',
                      maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
                    }
                  : undefined
              }
            />

            {words.slice(0, 4).map((word, i) => (
              <span
                key={word.text}
                className={`float-chip absolute ${chipPositions[i]} flex items-center gap-2 rounded-full border border-white/10 bg-black-200/80 px-2.5 py-1.5 text-xs text-white backdrop-blur-sm md:px-3 md:py-2 md:text-sm`}
              >
                <img src={word.imgPath} alt="" className="size-4 rounded-full md:size-5" />
                {word.text}
              </span>
            ))}
          </div>
        </figure>
      </div>

      <AnimatedCounter />
    </section>
  )
}

export default Hero