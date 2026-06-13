import { useMemo, useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Package } from "lucide-react"
import {
  STORAGE_KEYS,
  SHIPMENT_STATUSES,
  nextStatus,
  statusLabel,
} from "@/lib/constants"
import { useCollection } from "@/hooks/useCollection"
import { calcularCostoImportacion } from "@/lib/tariffs"
import { formatCurrency, formatDate, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"
import PageHeader from "@/components/PageHeader"
import StatusBadge from "@/components/StatusBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"

export default function ShipmentDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items: shipments, upsert } = useCollection(STORAGE_KEYS.shipments)
  const { items: products } = useCollection(STORAGE_KEYS.products)
  const { items: tariffs } = useCollection(STORAGE_KEYS.tariffs)
  const { items: users } = useCollection(STORAGE_KEYS.users)

  const shipment = shipments.find((s) => s.id === id)

  const [destination, setDestination] = useState("")
  useEffect(() => {
    if (shipment) setDestination(shipment.destination ?? "")
  }, [shipment?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const costo = useMemo(
    () =>
      shipment
        ? calcularCostoImportacion(shipment, { products, tariffs })
        : null,
    [shipment, products, tariffs],
  )

  if (!shipment) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted-foreground">Envío no encontrado.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/envios")}>
          <ArrowLeft className="size-4" />
          Volver a envíos
        </Button>
      </div>
    )
  }

  const upcoming = nextStatus(shipment.status)
  const isDelivered = shipment.status === "entregado"

  function advance() {
    if (!upcoming) return
    const updated = {
      ...shipment,
      status: upcoming,
      history: [
        ...shipment.history,
        { status: upcoming, date: new Date().toISOString() },
      ],
    }
    upsert(updated)
    toast.success(`Estado avanzado a “${statusLabel(upcoming)}”`)
  }

  function assignUser(value) {
    upsert({ ...shipment, assignedToUserId: value === "none" ? null : value })
    toast.success("Responsable actualizado")
  }

  function saveDestination() {
    upsert({ ...shipment, destination: destination.trim() })
    toast.success("Destino actualizado")
  }

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        className="mb-3 -ml-2 text-muted-foreground"
        onClick={() => navigate("/envios")}
      >
        <ArrowLeft className="size-4" />
        Envíos
      </Button>

      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <span className="font-mono">{shipment.reference}</span>
            <StatusBadge status={shipment.status} />
          </span>
        }
        description={shipment.destination}
      >
        <Button onClick={advance} disabled={isDelivered}>
          {isDelivered ? (
            <>
              <CheckCircle2 className="size-4" />
              Entregado
            </>
          ) : (
            <>
              Avanzar a “{statusLabel(upcoming)}”
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Columna principal */}
        <div className="space-y-6 lg:col-span-2">
          {/* Mercancía */}
          <Card className="p-0">
            <CardHeader className="px-6 pt-6">
              <CardTitle className="text-base">Mercancía incluida</CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Producto</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead className="text-right">Cant.</TableHead>
                    <TableHead className="text-right pr-6">Valor mercancía</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costo.lineas.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                        <Package className="mx-auto mb-2 size-7 opacity-40" />
                        Este envío no tiene mercancía.
                      </TableCell>
                    </TableRow>
                  ) : (
                    costo.lineas.map((l) => (
                      <TableRow key={l.product.id}>
                        <TableCell className="pl-6">
                          <div className="font-medium">{l.product.name}</div>
                          <div className="font-mono text-xs text-muted-foreground">
                            {l.product.sku}
                          </div>
                        </TableCell>
                        <TableCell>{l.product.category}</TableCell>
                        <TableCell className="text-right">{l.product.quantity}</TableCell>
                        <TableCell className="text-right pr-6">
                          {formatCurrency(l.valorMercancia)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Desglose de costo de importación */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Costo de importación</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead className="text-right">Arancel</TableHead>
                    <TableHead className="text-right">IVA</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costo.lineas.map((l) => (
                    <TableRow key={l.product.id}>
                      <TableCell>
                        <div className="font-medium">{l.product.name}</div>
                        <div className="text-xs text-muted-foreground">
                          Arancel {formatPercent(l.dutyRate)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(l.arancel)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(l.iva)}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(l.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-4 space-y-1.5 border-t pt-4 text-sm">
                <Row label="Valor mercancía" value={formatCurrency(costo.totales.valorMercancia)} />
                <Row label="Arancel" value={formatCurrency(costo.totales.arancel)} />
                <Row label="IVA" value={formatCurrency(costo.totales.iva)} />
                <div className="flex items-center justify-between border-t pt-2 text-base font-semibold">
                  <span>Total de importación</span>
                  <span className="text-primary">{formatCurrency(costo.totales.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Columna lateral */}
        <div className="space-y-6">
          {/* Asignación */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Asignación</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm">Responsable</Label>
                <Select
                  value={shipment.assignedToUserId ?? "none"}
                  onValueChange={assignUser}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin asignar</SelectItem>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Destino</Label>
                <div className="flex gap-2">
                  <Input
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    onClick={saveDestination}
                    disabled={destination.trim() === (shipment.destination ?? "")}
                  >
                    Guardar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Línea de tiempo</CardTitle>
            </CardHeader>
            <CardContent>
              <Timeline history={shipment.history} currentStatus={shipment.status} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  )
}

// Muestra todos los estados de la secuencia; los alcanzados llevan su fecha.
function Timeline({ history, currentStatus }) {
  const dateByStatus = Object.fromEntries(history.map((h) => [h.status, h.date]))
  return (
    <ol className="relative space-y-5">
      {SHIPMENT_STATUSES.map((s, i) => {
        const reached = s.value in dateByStatus
        const isCurrent = s.value === currentStatus
        const isLast = i === SHIPMENT_STATUSES.length - 1
        return (
          <li key={s.value} className="relative flex gap-3 pl-1">
            {!isLast && (
              <span
                className={cn(
                  "absolute left-[9px] top-6 h-[calc(100%+0.25rem)] w-px",
                  reached ? "bg-primary/40" : "bg-border",
                )}
              />
            )}
            <span className="relative z-10 mt-0.5">
              {reached ? (
                <CheckCircle2
                  className={cn("size-5", isCurrent ? "text-primary" : "text-primary/70")}
                />
              ) : (
                <Circle className="size-5 text-muted-foreground/40" />
              )}
            </span>
            <div className="flex-1">
              <div
                className={cn(
                  "text-sm font-medium",
                  reached ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {s.label}
                {isCurrent && (
                  <span className="ml-2 text-xs font-normal text-primary">actual</span>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {reached ? formatDate(dateByStatus[s.value]) : "Pendiente"}
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
