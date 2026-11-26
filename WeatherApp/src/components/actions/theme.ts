/* Colour that is not a palette choice: temperature on a cold→hot ramp. Everything
   else (sky, veil, pencil) is a CSS custom property set by [data-condition] in
   styles/pencil.css. */

const RAMP: [number, string][] = [
    [-15, '#6fa8e6'], [-5, '#8fc7e2'], [2, '#bfe0d8'], [10, '#ffe08a'],
    [18, '#ffb45c'], [26, '#f2823c'], [38, '#e2543a'],
]

const hex = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }
function mix(a: string, b: string, k: number) {
    const A = hex(a), B = hex(b)
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('')
}

export function tempColor(t: number): string {
    if (t <= RAMP[0][0]) return RAMP[0][1]
    for (let i = 1; i < RAMP.length; i++) {
        if (t <= RAMP[i][0]) {
            const [a, ca] = RAMP[i - 1], [b, cb] = RAMP[i]
            return mix(ca, cb, (t - a) / (b - a))
        }
    }
    return RAMP[RAMP.length - 1][1]
}
