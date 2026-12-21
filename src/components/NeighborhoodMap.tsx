import type { Neighborhood } from '../types'

type MapRegion = {
  id: Exclude<Neighborhood, 'other sf'>
  label: string
  d: string
  labelX: number
  labelY: number
  fontSize: number
}

const REGIONS: MapRegion[] = [
  {
    id: 'jackson sq',
    label: 'jackson sq',
    d: 'M144 106 L198 96 L216 118 L208 156 L158 162 L136 134 Z',
    labelX: 176,
    labelY: 132,
    fontSize: 11,
  },
  {
    id: 'fidi',
    label: 'fidi',
    d: 'M220 98 L282 88 L298 118 L290 160 L238 168 L214 136 Z',
    labelX: 256,
    labelY: 132,
    fontSize: 13,
  },
  {
    id: 'soma',
    label: 'soma',
    d: 'M134 168 L230 156 L288 170 L282 214 L158 208 L126 186 Z',
    labelX: 208,
    labelY: 190,
    fontSize: 14,
  },
  {
    id: 'mission bay',
    label: 'mission bay',
    d: 'M130 218 L248 224 L286 214 L290 250 L246 268 L140 262 L118 240 Z',
    labelX: 204,
    labelY: 246,
    fontSize: 12,
  },
  {
    id: 'dogpatch',
    label: 'dogpatch',
    d: 'M126 272 L248 276 L266 302 L238 326 L138 322 L114 296 Z',
    labelX: 200,
    labelY: 304,
    fontSize: 13,
  },
  {
    id: 'south sf',
    label: 'south sf',
    d: 'M148 338 L202 328 L242 340 L246 370 L208 390 L162 388 L140 364 Z',
    labelX: 194,
    labelY: 362,
    fontSize: 14,
  },
]

type Props = {
  selected: Neighborhood | null
  onSelect: (neighborhood: Neighborhood) => void
}

export function NeighborhoodMap({ selected, onSelect }: Props) {
  return (
    <div className="map-block mt-3">
      <svg
        viewBox="0 0 360 420"
        className="neighborhood-map"
        role="group"
        aria-label="map of san francisco neighborhoods"
      >
        <rect width="360" height="420" fill="#8fbfb6" />
        <path
          d="M112 16
             C148 6 214 6 252 18
             C276 26 296 22 312 34
             L312 50
             C278 42 236 38 198 44
             C158 50 124 46 98 56
             C78 64 62 56 50 46
             L50 28
             C72 20 90 22 112 16 Z"
          fill="#e7d3b4"
          stroke="#a67c58"
          strokeWidth="2"
        />
        <path
          d="M84 124
             C76 104 84 82 110 70
             L154 58
             L214 56
             L262 70
             L292 94
             L302 124
             L294 158
             L278 180
             L296 202
             L314 230
             L300 260
             L284 288
             L272 316
             L260 346
             L244 374
             L214 398
             L172 402
             L140 384
             L122 352
             L112 318
             L100 276
             L90 232
             L84 188
             L80 150
             Z"
          fill="#f3e4cf"
          stroke="#a67c58"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <text x="104" y="228" fill="#8a7764" fontSize="13" fontFamily="Pixelify Sans, sans-serif">
          sf
        </text>
        <text x="14" y="206" fill="#24584f" fontSize="13" fontFamily="Pixelify Sans, sans-serif">
          pacific
        </text>
        <text x="316" y="186" fill="#1e4d46" fontSize="13" fontFamily="Pixelify Sans, sans-serif">
          bay
        </text>
        <text x="128" y="36" fill="#6d5644" fontSize="11" fontFamily="Pixelify Sans, sans-serif">
          marin
        </text>

        {REGIONS.map((region) => {
          const active = selected === region.id
          return (
            <g key={region.id}>
              <path
                d={region.d}
                className={`map-region ${active ? 'is-selected' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={region.label}
                aria-pressed={active}
                onClick={() => onSelect(region.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onSelect(region.id)
                  }
                }}
              />
              <text
                x={region.labelX}
                y={region.labelY}
                textAnchor="middle"
                className={`map-label ${active ? 'is-selected' : ''}`}
                fontSize={region.fontSize}
                fontFamily="Pixelify Sans, sans-serif"
                fontWeight="700"
                pointerEvents="none"
              >
                {region.label}
              </text>
            </g>
          )
        })}
      </svg>

      <button
        type="button"
        className={`chip mt-3 w-full ${selected === 'other sf' ? 'active' : ''}`}
        aria-pressed={selected === 'other sf'}
        onClick={() => onSelect('other sf')}
      >
        other sf
      </button>
      <p className="mt-2 text-center text-xs text-[var(--caption)]">
        {selected ? `selected: ${selected}` : 'tap a neighborhood on the map'}
      </p>
    </div>
  )
}
