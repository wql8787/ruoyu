interface AmbientBackgroundProps {
  softened?: boolean;
}

export function AmbientBackground({ softened = false }: AmbientBackgroundProps) {
  return (
    <div className="print:hidden" aria-hidden="true">
      <img
        src="./assets/bg.png"
        alt=""
        className={`pointer-events-none fixed inset-0 z-0 h-full w-full select-none object-cover transition-[filter,transform] duration-500 ${
          softened ? 'scale-[1.05] blur-[14px] saturate-[1.08]' : ''
        }`}
      />
      {/* Ultra-light 5% optical softener on homepage; calm warm mist on sub-spaces */}
      <div
        className={`pointer-events-none fixed inset-0 z-0 transition-colors duration-500 ${
          softened
            ? 'bg-gradient-to-b from-[#fffcfd]/70 via-[#fcf9fb]/76 to-[#faf8fc]/82'
            : 'bg-white/[0.05]'
        }`}
      />
    </div>
  );
}
