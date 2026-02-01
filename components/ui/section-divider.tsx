import { cn } from "@/lib/utils"

interface SectionDividerProps {
  className?: string
}

export function SectionDivider({ className }: SectionDividerProps) {
  return (
    <div className={cn("w-full h-px my-12", className)}>
      <div
        className="w-full h-full"
        style={{
          background: `linear-gradient(
            90deg,
            transparent,
            rgba(var(--border-normal)) 20%,
            rgba(var(--border-normal)) 80%,
            transparent
          )`
        }}
      />
    </div>
  )
}
