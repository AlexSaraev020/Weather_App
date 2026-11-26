import { useEffect } from 'react'
import type { RefObject } from 'react'

/* Each card's outline is one continuous pen stroke measured from the card's own
   box: four quadratic sides whose end points overshoot past the corner, like a
   pen that does not lift cleanly. Two passes at different widths read as
   graphite, and the wobble itself comes from the #pw filter in pencil.css. */

const NS = 'http://www.w3.org/2000/svg'
const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function mulberry32(a: number) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0
    let t = Math.imul(a ^ a >>> 15, 1 | a)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

export function outlineD(w: number, h: number, rnd: () => number) {
  const j = () => (rnd() - 0.5) * 3.2
  const m = 6, o = 9
  const c = [[m, m], [w - m, m], [w - m, h - m], [m, h - m]]
  let d = `M${(m - o + j()).toFixed(1)} ${(m + j()).toFixed(1)}`
  for (let i = 1; i <= 4; i++) {
    const a = c[i - 1], b = c[i % 4]
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1
    const cx = (a[0] + b[0]) / 2 + (-dy / L) * j() * 2.4
    const cy = (a[1] + b[1]) / 2 + (dx / L) * j() * 2.4
    const ex = b[0] + dx / L * o + j() * 0.6
    const ey = b[1] + dy / L * o + j() * 0.6
    d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`
  }
  return d
}

const drawn = new WeakSet<Element>()

function paintOutline(card: HTMLElement, i: number, animate: boolean) {
  const w = card.offsetWidth, h = card.offsetHeight
  if (w < 5 || h < 5) return

  let svg = card.querySelector<SVGSVGElement>(':scope > .pencil-outline')
  if (!svg) {
    svg = document.createElementNS(NS, 'svg') as SVGSVGElement
    svg.setAttribute('class', 'pencil-outline')
    svg.setAttribute('aria-hidden', 'true')
    card.appendChild(svg)
  }
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
  svg.textContent = ''

  const g = document.createElementNS(NS, 'g')
  g.setAttribute('fill', 'none')
  g.setAttribute('stroke-linecap', 'round')
  const paths = [[1.8, .92], [1.1, .42]].map(([sw, op], k) => {
    const p = document.createElementNS(NS, 'path') as SVGPathElement
    p.setAttribute('d', outlineD(w, h, mulberry32(i * 104729 + k * 7919 + 11)))
    p.style.stroke = 'var(--pencil)'
    p.setAttribute('stroke-width', String(sw))
    p.setAttribute('opacity', String(op))
    g.appendChild(p)
    return p
  })
  svg.appendChild(g)

  if (!animate || drawn.has(card) || REDUCED()) return
  drawn.add(card)
  paths.forEach((p, k) => {
    const L = p.getTotalLength()
    p.style.strokeDasharray = `${L}`
    p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }],
      { duration: 620, delay: i * 45 + k * 110, easing: 'cubic-bezier(.22,.85,.28,1)', fill: 'both' })
  })
}

const pending = new WeakMap<Element, number>()
const ro = new ResizeObserver(entries => {
  entries.forEach(e => {
    cancelAnimationFrame(pending.get(e.target) ?? 0)
    const card = e.target as HTMLElement
    pending.set(card, requestAnimationFrame(() => paintOutline(card, indexOfCard(card), false)))
  })
})

let cards: HTMLElement[] = []
const indexOfCard = (el: Element) => Math.max(0, cards.indexOf(el as HTMLElement))

/* Call it with the app root and whatever changes the set of cards. */
export function useOutlines(root: RefObject<HTMLElement>, deps: unknown[]) {
  useEffect(() => {
    if (!root.current) return
    cards = Array.from(root.current.querySelectorAll<HTMLElement>('.card'))
    cards.forEach((c, i) => { ro.observe(c); paintOutline(c, i, true) })
    return () => cards.forEach(c => ro.unobserve(c))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
