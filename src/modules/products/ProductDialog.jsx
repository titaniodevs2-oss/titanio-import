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

const EMPTY = {
  sku: "",
  name: "",
  category: "",
  quantity: "",
  unitValue: "",
  originCountry: "",
  weightKg: "",
}

export default function ProductDialog({ open, onOpenChange, product, categories, onSave }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setForm(product ? { ...EMPTY, ...product } : EMPTY)
      setErrors({})
    }
  }, [open, product])

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const e = {}
    if (!form.sku.trim()) e.sku = "Requerido"
    if (!form.name.trim()) e.name = "Requerido"
    if (!form.category) e.category = "Requerido"
    if (!form.originCountry.trim()) e.originCountry = "Requerido"

    const num = (v) => (v === "" || v === null ? NaN : Number(v))
    if (!Number.isFinite(num(form.quantity)) || num(form.quantity) < 0)
      e.quantity = "Número ≥ 0"
    if (!Number.isFinite(num(form.unitValue)) || num(form.unitValue) < 0)
      e.unitValue = "Número ≥ 0"
    if (!Number.isFinite(num(form.weightKg)) || num(form.weightKg) < 0)
      e.weightKg = "Número ≥ 0"

    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSave({
      ...product,
      sku: form.sku.trim(),
      name: form.name.trim(),
      category: form.category,
      quantity: Number(form.quantity),
      unitValue: Number(form.unitValue),
      originCountry: form.originCountry.trim(),
      weightKg: Number(form.weightKg),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? "Editar producto" : "Nuevo producto"}</DialogTitle>
          <DialogDescription>
            Completa los datos de la mercancía. Los campos marcados son obligatorios.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="SKU" error={errors.sku}>
              <Input value={form.sku} onChange={(e) => set("sku", e.target.value)} />
            </Field>
            <Field label="Categoría" error={errors.category}>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecciona…" />
                </SelectTrigger>
                <SelectContent>
                  {categories.length === 0 && (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      No hay categorías
                    </div>
                  )}
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <Field label="Nombre" error={errors.name}>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Cantidad" error={errors.quantity}>
              <Input
                type="number"
                min="0"
                value={form.quantity}
                onChange={(e) => set("quantity", e.target.value)}
              />
            </Field>
            <Field label="Valor unitario" error={errors.unitValue}>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.unitValue}
                onChange={(e) => set("unitValue", e.target.value)}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="País de origen" error={errors.originCountry}>
              <Input
                value={form.originCountry}
                onChange={(e) => set("originCountry", e.target.value)}
              />
            </Field>
            <Field label="Peso (kg)" error={errors.weightKg}>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.weightKg}
                onChange={(e) => set("weightKg", e.target.value)}
              />
            </Field>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">{product ? "Guardar cambios" : "Crear producto"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Field({ label, error, children }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
