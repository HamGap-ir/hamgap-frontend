export interface GemIconProps {
  size?: number
  className?: string
}

/**
 * Upright standing crimson-obsidian crystal gemstone icon for HamGap Gems (گوهر).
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
      {/* Upright crystal base silhouette */}
      <path d="M16 2L24.5 9.5L23.5 22.5L16 30L8.5 22.5L7.5 9.5L16 2Z" fill="#1A040A" />

      {/* Upper crown facets */}
      <path d="M16 2L7.5 9.5L12.5 11.5L16 2Z" fill="#FB7185" />
      <path d="M16 2L12.5 11.5H19.5L16 2Z" fill="#E11D48" />
      <path d="M16 2L19.5 11.5L24.5 9.5L16 2Z" fill="#9F1239" />

      {/* Middle vertical crystal body */}
      <path d="M7.5 9.5L12.5 11.5L11.5 21L8.5 22.5L7.5 9.5Z" fill="#BE123C" />
      <path d="M12.5 11.5H19.5L20.5 21H11.5L12.5 11.5Z" fill="#881337" />
      <path d="M19.5 11.5L24.5 9.5L23.5 22.5L20.5 21L19.5 11.5Z" fill="#4C0519" />

      {/* Lower pointed tip */}
      <path d="M8.5 22.5L11.5 21L16 30L8.5 22.5Z" fill="#4C0519" />
      <path d="M11.5 21H20.5L16 30L11.5 21Z" fill="#3B0414" />
      <path d="M20.5 21L23.5 22.5L16 30L20.5 21Z" fill="#1A040A" />

      {/* Glassy vertical ridge specular highlight */}
      <path d="M12.8 11.8L16 3.8L15.4 11.8H12.8Z" fill="#FFE4E6" fillOpacity="0.85" />
      <path d="M12.6 12.6L14.5 12.6L13.2 20.2L11.9 20.2L12.6 12.6Z" fill="#FDA4AF" fillOpacity="0.45" />
    </svg>
  )
}
