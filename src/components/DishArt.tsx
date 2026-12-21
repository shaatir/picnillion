import type { Tier } from '../types'
import { dishMarkup } from '../lib/pixelArt'

export function DishArt({ tier, size = 72 }: { tier: Tier; size?: number | string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className="pixel-art"
      dangerouslySetInnerHTML={{ __html: dishMarkup(tier) }}
    />
  )
}
