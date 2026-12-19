'use client';

export default function ScrollIndicator() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex flex-col items-center gap-3"
    >
      <div className="relative h-12 w-px overflow-hidden bg-silver-300/20">
        <div className="animate-signal-drop absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-signal to-signal-soft" />
      </div>
      <span className="hud-label text-[10px] text-silver-300/80">SCROLL</span>
    </div>
  );
}
