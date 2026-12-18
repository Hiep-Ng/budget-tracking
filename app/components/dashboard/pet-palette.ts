import { Color } from 'three'

export type PetKind = 'corgi' | 'poodle'

export type PetPalette = {
  corgiGold: string
  corgiDeep: string
  white: string
  poodle: string
  poodleDeep: string
  poodleLight: string
  nose: string
  eye: string
  blush: string
  shadow: string
}

function readToken(styles: CSSStyleDeclaration, name: string) {
  return styles.getPropertyValue(name).trim()
}

function mix(a: string, b: string, t: number) {
  const color = new Color(a)
  color.lerp(new Color(b), t)
  return `#${color.getHexString()}`
}

export function readPetPalette(): PetPalette {
  const styles = getComputedStyle(document.documentElement)
  const cream = readToken(styles, '--cream')
  const peach = readToken(styles, '--peach')
  const warmBrown = readToken(styles, '--warm-brown')
  const butter = readToken(styles, '--butter')
  const surface = readToken(styles, '--surface')
  const peachMuted = readToken(styles, '--peach-muted')
  const mutedFill = readToken(styles, '--muted-fill')
  const inkStrong = readToken(styles, '--ink-strong')

  return {
    corgiGold: mix(butter, peach, 0.46),
    corgiDeep: mix(peach, warmBrown, 0.3),
    white: mix(surface, cream, 0.35),
    poodle: mix(warmBrown, peach, 0.58),
    poodleDeep: mix(warmBrown, peachMuted, 0.22),
    poodleLight: mix(peachMuted, butter, 0.4),
    nose: inkStrong,
    eye: inkStrong,
    blush: peach,
    shadow: mix(mutedFill, warmBrown, 0.16),
  }
}
