import { Color } from 'three'

export type AccountantPalette = {
  cream: string
  peach: string
  sage: string
  warmBrown: string
  butter: string
  surface: string
  mutedFill: string
  peachMuted: string
  borderWarm: string
  inkStrong: string
  sageInk: string
  skin: string
  hair: string
  wood: string
  blouse: string
  bottoms: string
}

function readToken(styles: CSSStyleDeclaration, name: string) {
  return styles.getPropertyValue(name).trim()
}

function mix(a: string, b: string, t: number) {
  const color = new Color(a)
  color.lerp(new Color(b), t)
  return `#${color.getHexString()}`
}

export function readAccountantPalette(): AccountantPalette {
  const styles = getComputedStyle(document.documentElement)
  const cream = readToken(styles, '--cream')
  const peach = readToken(styles, '--peach')
  const sage = readToken(styles, '--sage')
  const warmBrown = readToken(styles, '--warm-brown')
  const butter = readToken(styles, '--butter')
  const surface = readToken(styles, '--surface')
  const mutedFill = readToken(styles, '--muted-fill')
  const peachMuted = readToken(styles, '--peach-muted')
  const borderWarm = readToken(styles, '--border-warm')
  const inkStrong = readToken(styles, '--ink-strong')
  const sageInk = readToken(styles, '--sage-ink')

  return {
    cream,
    peach,
    sage,
    warmBrown,
    butter,
    surface,
    mutedFill,
    peachMuted,
    borderWarm,
    inkStrong,
    sageInk,
    skin: mix(cream, peachMuted, 0.55),
    hair: mix(warmBrown, inkStrong, 0.35),
    wood: mix(warmBrown, peachMuted, 0.28),
    blouse: mix(peach, cream, 0.22),
    bottoms: mix(sage, sageInk, 0.18),
  }
}
