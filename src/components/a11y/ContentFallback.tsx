'use client';

/**
 * Static cinematic poster backdrop shown in Lite mode, Save-Data,
 * prefers-reduced-motion, or when WebGL2 is unavailable.
 */
export default function ContentFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
    >
      <div className="lite-grid absolute inset-0 opacity-60" />
      <div
        className="absolute left-1/2 top-[34%] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(61,123,255,0.42) 0%, rgba(17,21,28,0.18) 52%, transparent 74%)',
        }}
      />
      {/* Subtle geometric lattice SVG echoing The Core (framed right on desktop) */}
      <svg
        viewBox="0 0 600 600"
        fill="none"
        className="absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 opacity-20 sm:h-[580px] sm:w-[580px] lg:left-[70%]"
      >
        <circle cx="300" cy="300" r="240" stroke="#323B48" strokeWidth="1" />
        <circle cx="300" cy="300" r="186" stroke="#3D7BFF" strokeWidth="0.8" />
        <circle cx="300" cy="300" r="132" stroke="#323B48" strokeWidth="1" />
        <polygon
          points="300,150 430,225 430,375 300,450 170,375 170,225"
          stroke="#AEB8C6"
          strokeWidth="0.9"
        />
        <line x1="300" y1="0" x2="300" y2="600" stroke="#3D7BFF" strokeOpacity="0.25" strokeWidth="0.7" />
        <circle cx="300" cy="300" r="8" fill="#3D7BFF" fillOpacity="0.8" />
      </svg>
      <div className="css-vignette absolute inset-0" />
    </div>
  );
}
