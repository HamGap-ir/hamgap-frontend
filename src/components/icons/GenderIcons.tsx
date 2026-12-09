export function BoyAvatarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="24" fill="#E6F7F6" />
      {/* Shoulders / Turquoise Shirt */}
      <path
        d="M10 44c1.2-7.4 6.8-12 14-12s12.8 4.6 14 12"
        fill="#0F9D9A"
      />
      {/* Neck */}
      <rect x="20.5" y="27" width="7" height="7" rx="3" fill="#F2B892" />
      {/* Ears */}
      <circle cx="14.5" cy="21.5" r="2.6" fill="#F2B892" />
      <circle cx="33.5" cy="21.5" r="2.6" fill="#F2B892" />
      {/* Face */}
      <rect x="15" y="12" width="18" height="19" rx="9" fill="#FAD0B0" />
      {/* Short Stylish Hair */}
      <path
        d="M14.5 20.5c-.4-6.5 3.6-11.5 9.8-11.5 5.4 0 9.6 3.7 9.2 11.2-.5-2.6-2-4.6-4.2-5.4-2.8-1-6.5-.2-9.8 1.2-2.2.9-3.8 2.4-5 4.5Z"
        fill="#243044"
      />
      {/* Eyes */}
      <circle cx="20.2" cy="21.2" r="1.35" fill="#1E242B" />
      <circle cx="27.8" cy="21.2" r="1.35" fill="#1E242B" />
      {/* Smile */}
      <path
        d="M21 25.5c1.6 1.5 4.4 1.5 6 0"
        stroke="#B86B4B"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function GirlAvatarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="24" fill="#FCE8ED" />
      {/* Back Flowing Hair */}
      <path
        d="M12.5 23c0-8.5 5-14 11.5-14s11.5 5.5 11.5 14v11.5c0 1.4-1.1 2.5-2.5 2.5H15c-1.4 0-2.5-1.1-2.5-2.5V23Z"
        fill="#2B2233"
      />
      {/* Shoulders / Pomegranate Top */}
      <path
        d="M10.5 44c1.2-7.2 6.6-11.8 13.5-11.8S36.3 36.8 37.5 44"
        fill="#D9385A"
      />
      {/* Neck */}
      <rect x="20.8" y="27" width="6.4" height="6.8" rx="3" fill="#F2B892" />
      {/* Face */}
      <rect x="15.5" y="13" width="17" height="17.8" rx="8.5" fill="#FAD0B0" />
      {/* Parted Bangs */}
      <path
        d="M15 21c.3-5.8 4-9.5 9-9.5s8.7 3.7 9 9.5c-2.6-.9-5-2.7-6.6-5.2-1.8 2.6-4.8 4.4-11.4 5.2Z"
        fill="#2B2233"
      />
      {/* Rosy Cheeks */}
      <circle cx="18.3" cy="23.5" r="1.6" fill="#F48AA0" opacity="0.55" />
      <circle cx="29.7" cy="23.5" r="1.6" fill="#F48AA0" opacity="0.55" />
      {/* Eyes */}
      <circle cx="20.4" cy="21.4" r="1.3" fill="#1E242B" />
      <circle cx="27.6" cy="21.4" r="1.3" fill="#1E242B" />
      {/* Smile */}
      <path
        d="M21.3 25.5c1.5 1.4 3.9 1.4 5.4 0"
        stroke="#C2596B"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
