export function SpeedIntro({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="panel px-4 py-6 text-center">
        <p className="kicker">phase 2</p>
        <h2 className="pixel-title mt-3 text-[18px] leading-7">the next questions are all about speed.</h2>
        <p className="mt-3 text-[18px] leading-6 text-[var(--body)]">
          answer fast. more time left means a rarer dish in the basket.
        </p>
      </div>
      <button className="primary-btn mt-5" type="button" onClick={onContinue}>
        i&apos;m ready
      </button>
    </div>
  )
}
