/** Nami means wave in Japanese. `a`, `b` and `c` are the page's three ribbons, from back to front. */
export const Waves = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[44rem] overflow-hidden">
    <svg viewBox="0 0 1440 700" preserveAspectRatio="none" className="drift h-full w-[118%]">
      <path className="fill-wave-a" d="M0 0H1440V430C1290 560 1130 500 960 380S600 200 400 300 120 420 0 340Z" />
      <path className="fill-wave-b" d="M0 0H1440V300C1310 400 1160 390 1000 270S660 90 470 170 160 290 0 210Z" />
      <path className="fill-wave-c" d="M330 0H1440V160C1330 250 1200 250 1060 160S800 20 660 60 440 60 330 0Z" />
    </svg>
  </div>
);

/** The surface of a wave, for panels that fill up. It takes the text colour and moves gently. */
export const Swell = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 800 40" preserveAspectRatio="none" className={`swell -mb-px block h-7 w-[200%] fill-current ${className}`}><path d="M0 20C50 0 150 0 200 20S350 40 400 20 550 0 600 20 750 40 800 20V41H0Z" /></svg>
);
