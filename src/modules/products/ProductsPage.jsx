import { useMemo, useState } from "react"
import { Plus, Search, Pencil, Trash2, Package } from "lucide-react"
import { STORAGE_KEYS } from "@/lib/constants"
import { useCollection } from "@/hooks/useCollection"
import { formatCurrency, formatNumber } from "@/lib/format"
import PageHeader from "@/components/PageHeader"
import ConfirmDialog from "@/components/ConfirmDialog"
import ProductDialog from "./ProductDialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"

export default function ProductsPage() {
  const { items: products, upsert, remove } = useCollection(STORAGE_KEYS.products)
  const { items: tariffs } = useCollection(STORAGE_KEYS.tariffs)
  const categories = useMemo(
    () => [...new Set(tariffs.map((t) => t.category))].sort(),
    [tariffs],
  )

  const [query, setQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
    )
  }, [products, query])

  function openNew() {
    setEditing(null)
    setDialogOpen(true)
  }
  function openEdit(p) {
    setEditing(p)
    setDialogOpen(true)
  }
  function handleSave(data) {
    upsert(data)
    toast.success(data.id ? "Producto actualizado" : "Producto creado")
  }
  function handleDelete() {
    if (!toDelete) return
    remove(toDelete.id)
    toast.success("Producto eliminado")
    setToDelete(null)
  }

  return (
    <div>
      <PageHeader
        title="Mercancía"
        description="Catálogo de productos a importar."
      >
        <Button onClick={openNew}>
          <Plus className="size-4" />
          Nuevo producto
        </Button>
      </PageHeader>

      <div className="mb-4 relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Buscar por nombre o SKU…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <Card className="overflow-hidden p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead className="text-right">Cantidad</TableHead>
              <TableHead className="text-right">Valor unit.</TableHead>
              <TableHead>Origen</TableHead>
              <TableHead className="text-right">Peso (kg)</TableHead>
              <TableHead className="w-[1%]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                  <Package className="mx-auto mb-2 size-8 opacity-40" />
                  {products.length === 0
                    ? "Aún no hay productos. Crea el primero."
                    : "Sin resultados para la búsqueda."}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{p.category}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{formatNumber(p.quantity)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(p.unitValue)}</TableCell>
                  <TableCell>{p.originCountry}</TableCell>
                  <TableCell className="text-right">{formatNumber(p.weightKg)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setToDelete(p)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <ProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={editing}
        categories={categories}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Eliminar producto"
        description={`¿Seguro que deseas eliminar "${toDelete?.name}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  )
}
