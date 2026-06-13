import { Badge } from "@/components/ui/badge"
import { SHIPMENT_STATUS_BADGE, statusLabel } from "@/lib/constants"
import { cn } from "@/lib/utils"

export default function StatusBadge({ status, className }) {
  return (
    <Badge
      variant="outline"
      className={cn(SHIPMENT_STATUS_BADGE[status], className)}
    >
      {statusLabel(status)}
    </Badge>
  )
}
