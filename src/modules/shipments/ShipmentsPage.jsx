import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Plus, Truck, ChevronRight } from "lucide-react"
import { STORAGE_KEYS, SHIPMENT_STATUSES } from "@/lib/constants"
import { useCollection } from "@/hooks/useCollection"
import { useAuth } from "@/context/AuthContext"
import { nextReference } from "@/lib/shipments"
import PageHeader from "@/components/PageHeader"
import StatusBadge from "@/components/StatusBadge"
import ShipmentDialog from "./ShipmentDialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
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

export default function ShipmentsPage() {
  const navigate = useNavigate()
  const { items: shipments, upsert } = useCollection(STORAGE_KEYS.shipments)
  const { items: products } = useCollection(STORAGE_KEYS.products)
  const { items: users } = useCollection(STORAGE_KEYS.users)
  const { user } = useAuth()

  const [statusFilter, setStatusFilter] = useState("all")
  const [onlyMine, setOnlyMine] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  const userName = (id) => users.find((u) => u.id === id)?.name

  const filtered = useMemo(() => {
    return shipments
      .filter((s) => (statusFilter === "all" ? true : s.status === statusFilter))
      .filter((s) => (onlyMine ? s.assignedToUserId === user?.id : true))
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
  }, [shipments, statusFilter, onlyMine, user])

  function handleCreate(data) {
    const now = new Date().toISOString()
    const created = upsert({
      ...data,
      status: "en_origen",
      history: [{ status: "en_origen", date: now }],
      createdAt: now,
    })
    toast.success(`Envío ${created.reference} creado`)
    navigate(`/envios/${created.id}`)
  }

  return (
    <div>
      <PageHeader title="Envíos" description="Seguimiento de ruta de la mercancía importada.">
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="size-4" />
          Nuevo envío
        </Button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {SHIPMENT_STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <Checkbox checked={onlyMine} onCheckedChange={(v) => setOnlyMine(!!v)} />
          Ver solo los míos
        </label>
      </div>

      <Card className="overflow-hidden p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Referencia</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Responsable</TableHead>
              <TableHead>Destino</TableHead>
              <TableHead className="text-right">Productos</TableHead>
              <TableHead className="w-[1%]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                  <Truck className="mx-auto mb-2 size-8 opacity-40" />
                  {shipments.length === 0
                    ? "Aún no hay envíos. Crea el primero."
                    : "Sin envíos para los filtros seleccionados."}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((s) => (
                <TableRow
                  key={s.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/envios/${s.id}`)}
                >
                  <TableCell className="font-mono font-medium">{s.reference}</TableCell>
                  <TableCell>
                    <StatusBadge status={s.status} />
                  </TableCell>
                  <TableCell>
                    {s.assignedToUserId ? (
                      userName(s.assignedToUserId) ?? "—"
                    ) : (
                      <span className="text-muted-foreground">Sin asignar</span>
                    )}
                  </TableCell>
                  <TableCell className="max-w-[220px] truncate">{s.destination}</TableCell>
                  <TableCell className="text-right">{s.productIds?.length ?? 0}</TableCell>
                  <TableCell>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <ShipmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        suggestedReference={nextReference(shipments)}
        products={products}
        users={users}
        onSave={handleCreate}
      />
    </div>
  )
}
