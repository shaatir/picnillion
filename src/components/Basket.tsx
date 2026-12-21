import { motion } from 'framer-motion'
import { pixelBasketSvg } from '../lib/pixelArt'
import type { PackedAnswer, Tier } from '../types'

type BasketProps = {
  packed: PackedAnswer[]
  squash: boolean
  shaking?: boolean
  idle?: boolean
  steam?: boolean
  size?: 'md' | 'lg'
  previewDishes?: Tier[]
}

export function Basket({
  packed,
  squash,
  shaking = false,
  idle = false,
  steam = false,
  size = 'md',
  previewDishes = [],
}: BasketProps) {
  const dishes = packed.length > 0 ? packed.map((item) => item.tier) : previewDishes

  return (
    <div className={`basket-figure relative mx-auto ${idle ? 'idle-bob' : ''} ${size === 'lg' ? 'basket-lg' : 'basket-md'}`}>
      {steam && (
        <>
          <span className="steam left-[42%] top-1" />
          <span className="steam left-[50%] top-0" style={{ animationDelay: '0.3s' }} />
          <span className="steam left-[58%] top-2" style={{ animationDelay: '0.6s' }} />
        </>
      )}
      <motion.div
        className="relative"
        animate={
          shaking
            ? { rotate: [0, -4, 4, -3, 3, 0], y: [0, -4, 0] }
            : squash
              ? { scaleX: 1.08, scaleY: 0.92 }
              : { scaleX: 1, scaleY: 1, rotate: 0 }
        }
        transition={{ type: 'spring', stiffness: 320, damping: 16 }}
      >
        <div
          className="pixel-basket"
          dangerouslySetInnerHTML={{ __html: pixelBasketSvg(dishes, size === 'lg') }}
        />
      </motion.div>
    </div>
  )
}
