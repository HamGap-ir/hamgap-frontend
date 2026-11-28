export interface HamGapLogoProps {
  size?: number
  showWordmark?: boolean
  className?: string
}

/**
 * Theme-aware brand mark for HamGap (هم‌گپ).
 * Uses semantic CSS tokens so Light/Dark mode transitions apply automatically.
 */
export function HamGapLogo({
  size = 40,
  showWordmark = true,
  className = '',
}: HamGapLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`.trim()}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill="var(--color-surface-elevated)"
          stroke="var(--color-border)"
          strokeWidth="2"
        />

        {/* Top-Right Turquoise Bubble */}
        <path
          d="M36 14C44.8366 14 52 20.268 52 28C52 35.732 44.8366 42 36 42H29.5L23.5 46.5C22.7 47.1 21.6 46.4 21.8 45.4L22.8 40.3C20.9 37.8 20 34.9 20 31.5C20 21.835 27.1634 14 36 14Z"
          fill="var(--color-primary)"
        />

        {/* Bottom-Left Pomegranate Bubble */}
        <path
          d="M27 24C18.7157 24 12 29.8203 12 37C12 40.3 13.4 43.3 15.8 45.6L14.8 50.2C14.6 51.2 15.7 51.9 16.5 51.3L22 47.2C23.6 47.7 25.3 48 27 48C35.2843 48 42 42.1797 42 35C42 28.9 35.2843 24 27 24Z"
          fill="var(--color-accent)"
          fillOpacity="0.92"
        />

        {/* Saffron Gold Match Spark */}
        <path
          d="M31.5 25.5L33.4 30.6L38.5 32.5L33.4 34.4L31.5 39.5L29.6 34.4L24.5 32.5L29.6 30.6L31.5 25.5Z"
          fill="var(--color-highlight)"
        />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="text-lg font-extrabold tracking-tight text-text-primary">
            هم‌گپ
          </span>
          <span className="text-[11px] font-medium text-text-muted">HamGap</span>
        </div>
      )}
    </div>
  )
}
