/**
 * Node card colour palette.
 *
 * Each entry defines the visual tokens used by CustomNode in both
 * light and dark mode. All values are raw CSS colour strings so they
 * can be applied as inline `style` vars — no Tailwind class generation needed.
 *
 * oklch(L  C  H)
 *   L – lightness  0‒1
 *   C – chroma     0‒0.4
 *   H – hue angle  0‒360
 *
 * Backgrounds use color-mix(in srgb, ...) to blend the accent into the solid
 * card base so the result is fully opaque (no canvas bleed-through).
 * srgb interpolation is used deliberately — oklch mixing with achromatic
 * colours (C=0, hue=none) causes browsers to hallucinate a hue, making all
 * cards appear the same tint. srgb has no hue interpolation so white stays white.
 *   Light base: white  (#ffffff)
 *   Dark  base: #2c2c2c — matches --card oklch(0.205 0 0) in dark mode
 */

export type NodeColorKey =
  | 'teal'
  | 'violet'
  | 'rose'
  | 'amber'
  | 'sky'
  | 'emerald'
  | 'indigo'
  | 'coral'

export type NodeColorTokens = {
  /** Solid swatch shown in the colour picker */
  swatch: string
  /** 4-side card border — light mode */
  borderLight: string
  /** Card background — light mode (opaque tinted) */
  bgLight: string
  /** Header label text — light mode */
  textLight: string
  /** 4-side card border — dark mode */
  borderDark: string
  /** Card background — dark mode (opaque tinted) */
  bgDark: string
  /** Header label text — dark mode */
  textDark: string
  /** Glow / text-shadow colour (alpha applied at use-site) */
  glow: string
}

export const NODE_PALETTE: Record<NodeColorKey, NodeColorTokens> = {
  teal: {
    swatch:      'oklch(0.618 0.118 178)',
    borderLight: 'oklch(0.618 0.118 178 / 55%)',
    bgLight:     'color-mix(in srgb, oklch(0.618 0.118 178) 10%, #ffffff)',
    textLight:   'oklch(0.42  0.118 178)',
    borderDark:  'oklch(0.74  0.155 178 / 55%)',
    bgDark:      'color-mix(in srgb, oklch(0.74 0.155 178) 14%, #2c2c2c)',
    textDark:    'oklch(0.82  0.155 178)',
    glow:        'oklch(0.74  0.155 178)',
  },
  violet: {
    swatch:      'oklch(0.62  0.22  290)',
    borderLight: 'oklch(0.62  0.22  290 / 55%)',
    bgLight:     'color-mix(in srgb, oklch(0.62 0.22 290) 10%, #ffffff)',
    textLight:   'oklch(0.42  0.20  290)',
    borderDark:  'oklch(0.76  0.22  290 / 55%)',
    bgDark:      'color-mix(in srgb, oklch(0.76 0.22 290) 14%, #2c2c2c)',
    textDark:    'oklch(0.84  0.20  290)',
    glow:        'oklch(0.76  0.22  290)',
  },
  rose: {
    swatch:      'oklch(0.64  0.22   5)',
    borderLight: 'oklch(0.64  0.22   5 / 55%)',
    bgLight:     'color-mix(in srgb, oklch(0.64 0.22 5) 10%, #ffffff)',
    textLight:   'oklch(0.44  0.20   5)',
    borderDark:  'oklch(0.76  0.22   5 / 55%)',
    bgDark:      'color-mix(in srgb, oklch(0.76 0.22 5) 14%, #2c2c2c)',
    textDark:    'oklch(0.85  0.20   5)',
    glow:        'oklch(0.76  0.22   5)',
  },
  amber: {
    swatch:      'oklch(0.72  0.17  75)',
    borderLight: 'oklch(0.72  0.17  75 / 55%)',
    bgLight:     'color-mix(in srgb, oklch(0.72 0.17 75) 10%, #ffffff)',
    textLight:   'oklch(0.48  0.16  75)',
    borderDark:  'oklch(0.82  0.17  75 / 55%)',
    bgDark:      'color-mix(in srgb, oklch(0.82 0.17 75) 14%, #2c2c2c)',
    textDark:    'oklch(0.88  0.16  75)',
    glow:        'oklch(0.82  0.17  75)',
  },
  sky: {
    swatch:      'oklch(0.65  0.17  220)',
    borderLight: 'oklch(0.65  0.17  220 / 55%)',
    bgLight:     'color-mix(in srgb, oklch(0.65 0.17 220) 10%, #ffffff)',
    textLight:   'oklch(0.42  0.16  220)',
    borderDark:  'oklch(0.77  0.17  220 / 55%)',
    bgDark:      'color-mix(in srgb, oklch(0.77 0.17 220) 14%, #2c2c2c)',
    textDark:    'oklch(0.84  0.16  220)',
    glow:        'oklch(0.77  0.17  220)',
  },
  emerald: {
    swatch:      'oklch(0.65  0.18  155)',
    borderLight: 'oklch(0.65  0.18  155 / 55%)',
    bgLight:     'color-mix(in srgb, oklch(0.65 0.18 155) 10%, #ffffff)',
    textLight:   'oklch(0.42  0.17  155)',
    borderDark:  'oklch(0.77  0.18  155 / 55%)',
    bgDark:      'color-mix(in srgb, oklch(0.77 0.18 155) 14%, #2c2c2c)',
    textDark:    'oklch(0.84  0.17  155)',
    glow:        'oklch(0.77  0.18  155)',
  },
  indigo: {
    swatch:      'oklch(0.58  0.22  260)',
    borderLight: 'oklch(0.58  0.22  260 / 55%)',
    bgLight:     'color-mix(in srgb, oklch(0.58 0.22 260) 10%, #ffffff)',
    textLight:   'oklch(0.40  0.20  260)',
    borderDark:  'oklch(0.74  0.22  260 / 55%)',
    bgDark:      'color-mix(in srgb, oklch(0.74 0.22 260) 14%, #2c2c2c)',
    textDark:    'oklch(0.83  0.20  260)',
    glow:        'oklch(0.74  0.22  260)',
  },
  coral: {
    swatch:      'oklch(0.66  0.20  28)',
    borderLight: 'oklch(0.66  0.20  28 / 55%)',
    bgLight:     'color-mix(in srgb, oklch(0.66 0.20 28) 10%, #ffffff)',
    textLight:   'oklch(0.46  0.19  28)',
    borderDark:  'oklch(0.78  0.20  28 / 55%)',
    bgDark:      'color-mix(in srgb, oklch(0.78 0.20 28) 14%, #2c2c2c)',
    textDark:    'oklch(0.86  0.19  28)',
    glow:        'oklch(0.78  0.20  28)',
  },
}

export const NODE_COLOR_KEYS = Object.keys(NODE_PALETTE) as NodeColorKey[]

/** Pick a random colour key from the palette */
export function randomNodeColor(): NodeColorKey {
  return NODE_COLOR_KEYS[Math.floor(Math.random() * NODE_COLOR_KEYS.length)]
}
