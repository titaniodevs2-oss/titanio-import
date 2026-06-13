import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function TariffDialog({ open, onOpenChange, tariff, existing, onSave }) {
  const [category, setCategory] = useState("")
  const [ratePct, setRatePct] = useState("")
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setCategory(tariff?.category ?? "")
      setRatePct(tariff ? String((tariff.dutyRate * 100).toFixed(2)) : "")
      setErrors({})
    }
  }, [open, tariff])

  function validate() {
    const e = {}
    const cat = category.trim()
    if (!cat) e.category = "Requerido"
    else {
      const dup = existing.some(
        (t) =>
          t.id !== tariff?.id &&
          t.category.toLowerCase() === cat.toLowerCase(),
      )
      if (dup) e.category = "Ya existe una tasa para esta categoría"
    }
    const rate = Number(ratePct)
    if (ratePct === "" || !Number.isFinite(rate) || rate < 0)
      e.ratePct = "Número ≥ 0"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSave({
      ...tariff,
      category: category.trim(),
      dutyRate: Number(ratePct) / 100,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{tariff ? "Editar tasa" : "Nueva tasa arancelaria"}</DialogTitle>
          <DialogDescription>
            Define el arancel (%) que aplica a una categoría de producto.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Categoría</Label>
            <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            {errors.category && (
              <p className="text-xs text-destructive">{errors.category}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Arancel (%)</Label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={ratePct}
              onChange={(e) => setRatePct(e.target.value)}
              placeholder="Ej. 10"
            />
            {errors.ratePct && (
              <p className="text-xs text-destructive">{errors.ratePct}</p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">{tariff ? "Guardar cambios" : "Crear tasa"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
