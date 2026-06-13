import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { formatCurrency } from "@/lib/format"

// Diálogo de creación de envío. La referencia se autogenera y se muestra.
export default function ShipmentDialog({
  open,
  onOpenChange,
  suggestedReference,
  products,
  users,
  onSave,
}) {
  const [destination, setDestination] = useState("")
  const [selected, setSelected] = useState([])
  const [assignedToUserId, setAssignedToUserId] = useState("none")
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setDestination("")
      setSelected([])
      setAssignedToUserId("none")
      setErrors({})
    }
  }, [open])

  function toggle(id) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }

  function validate() {
    const e = {}
    if (!destination.trim()) e.destination = "Requerido"
    if (selected.length === 0) e.products = "Selecciona al menos un producto"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSave({
      reference: suggestedReference,
      destination: destination.trim(),
      productIds: selected,
      assignedToUserId: assignedToUserId === "none" ? null : assignedToUserId,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nuevo envío</DialogTitle>
          <DialogDescription>
            Referencia <span className="font-mono font-medium">{suggestedReference}</span> ·
            se crea en estado “En origen”.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Destino</Label>
            <Input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Cliente o destino final"
            />
            {errors.destination && (
              <p className="text-xs text-destructive">{errors.destination}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Responsable (opcional)</Label>
            <Select value={assignedToUserId} onValueChange={setAssignedToUserId}>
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
            <Label>Mercancía incluida</Label>
            <div className="max-h-56 overflow-y-auto rounded-md border">
              {products.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">
                  No hay productos. Crea mercancía primero.
                </p>
              ) : (
                products.map((p) => (
                  <label
                    key={p.id}
                    className="flex cursor-pointer items-center gap-3 border-b px-3 py-2 last:border-0 hover:bg-muted/50"
                  >
                    <Checkbox
                      checked={selected.includes(p.id)}
                      onCheckedChange={() => toggle(p.id)}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {p.sku} · {p.category}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {p.quantity} × {formatCurrency(p.unitValue)}
                    </div>
                  </label>
                ))
              )}
            </div>
            {errors.products && (
              <p className="text-xs text-destructive">{errors.products}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Crear envío</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
