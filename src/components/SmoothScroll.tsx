import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/all'

gsap.registerPlugin(ScrollTrigger)

// Borrow the exact types from Lenis itself, so they always match the installed version
type ScrollToParams = Parameters<Lenis['scrollTo']>

// Keep one shared instance so any component can scroll programmatically
let lenis: Lenis | null = null

export const getLenis = (): Lenis | null => lenis

// Usage anywhere: scrollToTarget('#work')  or  scrollToTarget(0)
export const scrollToTarget = (
  target: ScrollToParams[0],
  options: ScrollToParams[1] = {}
): void => {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.6, ...options })
    return
  }
  // reduced-motion fallback: native jump
  if (typeof target === 'string') {
    document.querySelector(target)?.scrollIntoView()
  } else if (typeof target === 'number') {
    window.scrollTo(0, target)
  } else if (target instanceof HTMLElement) {
    target.scrollIntoView()
  }
}

const SmoothScroll = () => {
  useEffect(() => {
    // visitors who ask for less motion keep normal browser scrolling
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const instance = new Lenis({
      duration: 1.2, // higher = slower, glidier
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // fast start, long soft stop
      smoothWheel: true,
      wheelMultiplier: 1,
    })
    lenis = instance

    // 1. tell ScrollTrigger every time Lenis scrolls
    instance.on('scroll', ScrollTrigger.update)

    // 2. let GSAP's ticker drive Lenis (one animation loop for everything)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)

    // 3. don't let GSAP "catch up" after lag, it would cause jumps
    gsap.ticker.lagSmoothing(0)

    // smooth scroll for every <a href="#section"> on the page
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest('a[href^="#"]')
      if (!link) return
      const hash = link.getAttribute('href')
      if (!hash) return

      if (hash === '#') {
        e.preventDefault()
        instance.scrollTo(0, { duration: 1.6 })
        return
      }

      let el: Element | null = null
      try {
        el = document.querySelector(hash)
      } catch {
        return
      }
      if (!(el instanceof HTMLElement)) return

      e.preventDefault()
      instance.scrollTo(el, { duration: 1.6 })
    }
    document.addEventListener('click', onClick)

    // images and fonts change page height, so re-measure once everything has loaded
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)

    return () => {
      window.removeEventListener('load', refresh)
      document.removeEventListener('click', onClick)
      gsap.ticker.remove(tick)
      instance.destroy()
      if (lenis === instance) lenis = null
    }
  }, [])

  return null
}

export default SmoothScroll