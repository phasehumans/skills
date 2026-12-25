#!/usr/bin/env bun
// The WCAG contrast of two colours.
//
//   bun contrast.mts "#9A9998" "#1D1D1D"
const parse = (value: string | undefined): number[] => {
    const hex = value?.trim().replace(/^#/, '')
    if (!hex || !/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) {
        console.error('Usage: contrast.mts "#text" "#background" (3 or 6 digits, no transparency)')
        process.exit(2)
    }
    const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex
    return [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255)
}
const light = (rgb: number[]): number => {
    const [r = 0, g = 0, b = 0] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const a = light(parse(process.argv[2]))
const b = light(parse(process.argv[3]))
const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
// cut, not rounded: 4.499 is not 4.5
const shown = (Math.floor(ratio * 100) / 100).toFixed(2)
const mark = (limit: number) => (ratio >= limit ? 'pass' : 'FAIL')
console.log(`${shown}:1`)
console.log(`text (4.5)               ${mark(4.5)}`)
console.log(`large text, icons (3.0)  ${mark(3)}`)
