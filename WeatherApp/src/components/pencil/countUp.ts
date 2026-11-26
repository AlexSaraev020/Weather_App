import { useEffect, useState } from 'react'

/* Numerals count up when a place loads. Reduced motion gets the final number
   straight away. */
export function useCountUp(value: number, decimals: number) {
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [shown, setShown] = useState(() => (reduced() ? value : 0))

  useEffect(() => {
    if (reduced()) { setShown(value); return }
    const dur = 900, t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur)
      setShown(value * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value])

  // the same real minus sign deg() uses, so the hero and the rows agree
  return shown.toFixed(decimals).replace('-', '−')
}
