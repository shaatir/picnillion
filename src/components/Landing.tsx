import { Basket } from './Basket'
import { DishArt } from './DishArt'

export function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="panel px-4 py-5 text-center">
        <p className="kicker">sf office managers</p>
        <h1 className="logo-mark mt-3">PICNILLION</h1>
        <p className="mx-auto mt-3 max-w-[300px] text-[18px] leading-6 text-[var(--body)]">
          Type one answer. Rare answers pack a better picnic.
        </p>
      </div>

      <div className="relative mx-auto mt-4 flex h-[220px] w-full max-w-[340px] items-end justify-center">
        <div className="landing-orbit orbit-left -rotate-6">
          <DishArt tier="rare" size={42} />
        </div>
        <div className="landing-orbit orbit-right rotate-6">
          <DishArt tier="deep" size={44} />
        </div>
        <div className="landing-orbit orbit-top-left">
          <DishArt tier="solid" size={36} />
        </div>
        <div className="landing-orbit orbit-top-right">
          <DishArt tier="golden" size={38} />
        </div>
        <Basket packed={[]} previewDishes={['rare', 'deep', 'golden']} squash={false} idle size="lg" />
      </div>

      <div className="pt-2">
        <button className="primary-btn" type="button" onClick={onStart}>
          start packing
        </button>
        <p className="mt-3 text-center text-[16px] text-[var(--caption)]">zero login. just pack the basket.</p>
      </div>
    </div>
  )
}
