import { cn } from "@/lib/cn";

/**
 * حاشیه‌ی نورانی. A light travels around the border. Uses a registered
 * `--beam-angle` custom property so the conic gradient can animate.
 */
export function BorderBeam({ children, className, duration = 4, color = "var(--color-highlight)" }: { children: React.ReactNode; className?: string; duration?: number; color?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl p-[1.5px]", className)}>
      <span
        aria-hidden
        className="vf-beam-spin absolute inset-[-100%]"
        style={{
          background: `conic-gradient(from var(--beam-angle), transparent 0 78%, ${color} 92%, transparent 100%)`,
          animationDuration: `${duration}s`,
        }}
      />
      <div className="relative rounded-[calc(1rem-1.5px)] bg-surface">{children}</div>
    </div>
  );
}
