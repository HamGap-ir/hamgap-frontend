import { cn } from '@/lib/cn'

interface AvatarIconProps {
  className?: string
}

export function BoyAvatarIcon({ className }: AvatarIconProps) {
  return (
    <img
      src="/avatar-male.jpg"
      alt="آقا"
      className={cn('h-12 w-12 rounded-full object-cover', className)}
    />
  )
}

export function GirlAvatarIcon({ className }: AvatarIconProps) {
  return (
    <img
      src="/avatar-female.jpg"
      alt="خانم"
      className={cn('h-12 w-12 rounded-full object-cover', className)}
    />
  )
}
