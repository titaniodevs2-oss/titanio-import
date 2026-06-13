import { Container } from "lucide-react"
import { cn } from "@/lib/utils"

// Logo / marca "Titanio Imports".
export default function Brand({ className, compact = false }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <Container className="size-5" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-base font-bold tracking-tight text-foreground">
            Titanio <span className="text-primary">Imports</span>
          </div>
          <div className="text-[11px] text-muted-foreground">
            Gestión de importaciones
          </div>
        </div>
      )}
    </div>
  )
}
