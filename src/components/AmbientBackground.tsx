export function AmbientBackground() {
  return (
    <>
      <img
        src="./assets/bg.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full select-none object-cover"
      />
      {/* Ultra-light 5% uniform optical softener to preserve bg.png clarity */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-white/[0.05]"
      />
    </>
  );
}
