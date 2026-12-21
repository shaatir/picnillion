import { dishSlots } from './basketLayout'
import type { Tier } from '../types'

const DISH_PALETTE: Record<string, string> = {
  k: '#2a1a12',
  w: '#fff6e4',
  c: '#f0d2a0',
  g: '#6fbf55',
  d: '#3f8a3c',
  r: '#e25b45',
  y: '#ffd36a',
  o: '#f0a03a',
  b: '#c9843a',
  n: '#8a4b22',
  p: '#f7c6d4',
  t: '#ffe7a8',
  s: '#d9d0c4',
  m: '#f4efe6',
  u: '#7ad0d6',
}

const DISHES: Record<Tier, string[]> = {
  miss: [
    '................',
    '................',
    '.kkkkkkkkkkkkkk.',
    '.kwwwwwwwwwwwwk.',
    '.kwsssssssssswk.',
    '.kwwwwwwwwwwwwk.',
    '.kwsssssswwwwwk.',
    '.kwwwwwwwwwwwwk.',
    '.kwsssssssswwwk.',
    '.kwwwwwwwwwwwwk.',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  common: [
    '................',
    '......kkkk......',
    '....kkggggkk....',
    '...kgdgrygdgk...',
    '..kggdggggdggk..',
    '..kggrggydgggk..',
    '...kkmmmmmmkk...',
    '....kmmmmmmk....',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  trap: [
    '................',
    '....kkkkkkkk....',
    '...kttttttttk...',
    '..kktoooooookk..',
    '..ktooonoonook..',
    '..kktoooooookk..',
    '...kbbbbbbbbk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  solid: [
    '................',
    '......kkkk......',
    '....kkoooook....',
    '...kooyyyyyook..',
    '..kooyykkyyyook.',
    '..kooyyyyyyyook.',
    '...kooyyyyyook..',
    '....kbbbbbbk....',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  rare: [
    '................',
    '.kkkkkkkkkkkkkk.',
    '.kmmmmmccccccck.',
    '.kmmmmmccccccck.',
    '.kmmmmmccrrccck.',
    '.kmmmmmccggccck.',
    '.kmmmmmccccccck.',
    '.kmmmmmccccccck.',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  deep: [
    '................',
    '.....kkkkkk.....',
    '...kkwwwwwwkk...',
    '..kwwuuyyuuwwk..',
    '..kwwrwwwwrwwk..',
    '..kwwwwwwwwwwk..',
    '...kkwwwwwwkk...',
    '....krrrrrrk....',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  golden: [
    '................',
    '.kkkkkkkkkkkkkk.',
    '.kyyyyyyyyyyyyk.',
    '.kyyyyyyyyyyyyk.',
    '.kyyykkkkkkyyyk.',
    '.kyyyknnnnkyyyk.',
    '.kyyykkkkkkyyyk.',
    '.kyyyyyyyyyyyyk.',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
}

const BASKET_PALETTE: Record<string, string> = {
  k: '#3a2214',
  h: '#6b3d1e',
  H: '#8a5428',
  b: '#c9843a',
  B: '#e0a45a',
  d: '#a86a32',
  i: '#f6e2c4',
  s: '#8f5424',
}

const BASKET_BACK = [
  '..............hhhhhh..............',
  '............hh......hh............',
  '...........h..........h...........',
  '..........h............h..........',
  '.........h..............h.........',
  '........h................h........',
  '.......hhhhhhhhhhhhhhhhhhhh.......',
  '......kkkkkkkkkkkkkkkkkkkkkk......',
  '.....kkiiiiiiiiiiiiiiiiiiiikk.....',
  '.....kiiiiiiiiiiiiiiiiiiiiiiik....',
]

const BASKET_FRONT = [
  '.....kbbbbbbbbbbbbbbbbbbbbbbk.....',
  '.....kBBddddddddddddddddddBBk.....',
  '......kbbbbbbbbbbbbbbbbbbbbk......',
  '......kBBddssssssssssssddBBk......',
  '.......kbbbbbbbbbbbbbbbbbbk.......',
  '.......kBBddddddddddddddBBk.......',
  '........kbbbbbbbbbbbbbbbbk........',
  '.........kkbbbbbbbbbbbbkk.........',
  '...........kkkkkkkkkkkk...........',
]

export function spriteMarkup(rows: string[], palette: Record<string, string>, pixel = 1): string {
  const parts: string[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const key = row[x] ?? '.'
      if (key === '.' || key === ' ') {
        x += 1
        continue
      }
      let width = 1
      while (x + width < row.length && row[x + width] === key) width += 1
      const fill = palette[key]
      if (fill) {
        parts.push(
          `<rect x="${x * pixel}" y="${y * pixel}" width="${width * pixel}" height="${pixel}" fill="${fill}"/>`,
        )
      }
      x += width
    }
  })
  return parts.join('')
}

export function dishMarkup(tier: Tier): string {
  return `<g shape-rendering="crispEdges">${spriteMarkup(DISHES[tier], DISH_PALETTE)}</g>`
}

export function dishSvg(tier: Tier, size = 80): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges">${dishMarkup(tier)}</svg>`
}

export function pixelBasketSvg(tiers: Tier[], large = false): string {
  const slots = dishSlots(tiers.length, large)
  const dishes = tiers
    .map((tier, index) => {
      const slot = slots[index]
      if (!slot) return ''
      const size = (slot.size / 100) * 34
      const x = (slot.left / 100) * 34 - size / 2
      const y = (slot.top / 100) * 22 - size / 2
      return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(size / 16).toFixed(3)})">${dishMarkup(tier)}</g>`
    })
    .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 22" shape-rendering="crispEdges" aria-hidden="true">
    <g transform="translate(0 1)">${spriteMarkup(BASKET_BACK, BASKET_PALETTE)}</g>
    ${dishes}
    <g transform="translate(0 10)">${spriteMarkup(BASKET_FRONT, BASKET_PALETTE)}</g>
  </svg>`
}

export function cloudMarkup(): string {
  return spriteMarkup(
    [
      '....wwww......',
      '..wwwwwwww....',
      '.wwwwwwwwwww..',
      'wwwwwwwwwwwwww',
      '.wwwwwwwwwwww.',
    ],
    { w: '#f7fbff' },
  )
}

export function sunMarkup(): string {
  return spriteMarkup(
    [
      '....yyyy....',
      '..yyyyyyyy..',
      '.yyyyyyyyyy.',
      'yyyyyyyyyyyy',
      'yyyyyyyyyyyy',
      '.yyyyyyyyyy.',
      '..yyyyyyyy..',
      '....yyyy....',
    ],
    { y: '#ffe27a' },
  )
}

export function treeMarkup(kind: 'oak' | 'pine' | 'lantern'): string {
  if (kind === 'pine') {
    return spriteMarkup(
      [
        '.....gg.....',
        '....gggg....',
        '...ggdggg...',
        '..gggggggg..',
        '.gggdggdggg.',
        'gggggggggggg',
        '.....nn.....',
        '.....nn.....',
        '.....nn.....',
      ],
      { g: '#2f7a3a', d: '#1f5a2c', n: '#6b3d1e' },
    )
  }
  if (kind === 'lantern') {
    return spriteMarkup(
      [
        '.....yy.....',
        '....yyyy....',
        '....ywwy....',
        '....yyyy....',
        '.....nn.....',
        '.....nn.....',
        '....nnnn....',
      ],
      { y: '#ffd36a', w: '#fff4c8', n: '#6b3d1e' },
    )
  }
  return spriteMarkup(
    [
      '....gggg....',
      '..ggddddgg..',
      '.ggddggddgg.',
      'ggdggddggdgg',
      '.ggggddgggg.',
      '...gggggg...',
      '.....nn.....',
      '.....nn.....',
      '....nnnn....',
    ],
    { g: '#3f9a48', d: '#2d7a38', n: '#6b3d1e' },
  )
}

export function grassTuftMarkup(): string {
  return spriteMarkup(
    [
      'g..g..g.',
      'gg.gg.gg',
      '.gggggg.',
      '..dddd..',
    ],
    { g: '#8fd46a', d: '#3f8a3c' },
  )
}
