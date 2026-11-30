export interface GemIconProps {
  size?: number
  className?: string
}

/**
 * Realistic dark-crimson & obsidian-shaded gemstone icon for HamGap Gems (گوهر).
 * Uses rich garnet/ruby facets with deep obsidian shadows and crisp specular highlights.
 */
export function GemIcon({ size = 20, className = '' }: GemIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Outer organic-cut dark garnet/obsidian silhouette */}
      <path
        d="M15.6 2.5L25.2 6.8L29.2 15.8L23.8 26.2L14.8 29.5L5.8 24.8L2.8 14.2L7.4 5.4L15.6 2.5Z"
        fill="#1A040A"
      />

      {/* Deep ruby & crimson outer bevel facets */}
      <path d="M15.6 2.5L25.2 6.8L20.5 11.2L14.2 9.4L15.6 2.5Z" fill="#BE123C" />
      <path d="M7.4 5.4L15.6 2.5L14.2 9.4L9.2 12.2L7.4 5.4Z" fill="#E11D48" />
      <path d="M25.2 6.8L29.2 15.8L22.8 17.5L20.5 11.2L25.2 6.8Z" fill="#881337" />
      <path d="M2.8 14.2L7.4 5.4L9.2 12.2L7.8 18.6L2.8 14.2Z" fill="#9F1239" />

      {/* Dark obsidian-red lower shadow facets */}
      <path d="M29.2 15.8L23.8 26.2L19.4 22.4L22.8 17.5L29.2 15.8Z" fill="#4C0519" />
      <path d="M23.8 26.2L14.8 29.5L13.5 23.6L19.4 22.4L23.8 26.2Z" fill="#2D0410" />
      <path d="M5.8 24.8L14.8 29.5L13.5 23.6L8.8 20.8L5.8 24.8Z" fill="#4C0519" />
      <path d="M2.8 14.2L5.8 24.8L8.8 20.8L7.8 18.6L2.8 14.2Z" fill="#3B0414" />

      {/* Luminous crimson center table */}
      <path
        d="M14.2 9.4L20.5 11.2L22.8 17.5L19.4 22.4L13.5 23.6L8.8 20.8L7.8 18.6L9.2 12.2L14.2 9.4Z"
        fill="#9F1239"
      />
      <path
        d="M14.2 9.4L20.5 11.2L18.2 18.2L11.6 17.6L9.2 12.2L14.2 9.4Z"
        fill="#E11D48"
      />

      {/* Crisp glassy specular reflections */}
      <path d="M10.4 8.2L14.6 5.6L13.4 9.2L10.4 8.2Z" fill="#FFE4E6" fillOpacity="0.9" />
      <path d="M12.2 12.4L16.2 11.2L14.2 14.8L12.2 12.4Z" fill="#FB7185" fillOpacity="0.7" />
      <circle cx="11.2" cy="10.4" r="1.1" fill="#FFFFFF" fillOpacity="0.95" />
    </svg>
  )
}
