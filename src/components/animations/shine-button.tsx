import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** دکمه‌ی درخشان. A periodic glint for the one primary action on a page. */
export function ShineButton({ className, children, ...props }: ButtonProps) {
  return (
    <Button className={cn("relative overflow-hidden", className)} {...props}>
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-l from-transparent via-white/35 to-transparent" style={{ animation: "shine 2.4s ease-in-out infinite" }} />
      {children}
    </Button>
  );
}
