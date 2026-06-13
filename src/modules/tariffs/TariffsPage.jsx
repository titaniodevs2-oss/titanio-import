import { useState } from "react"
import { Plus, Pencil, Trash2, Receipt, Lock } from "lucide-react"
import { STORAGE_KEYS } from "@/lib/constants"
import { useCollection } from "@/hooks/useCollection"
import { useAuth } from "@/context/AuthContext"
import { formatPercent } from "@/lib/format"
import PageHeader from "@/components/PageHeader"
import ConfirmDialog from "@/components/ConfirmDialog"
import TariffDialog from "./TariffDialog"
import { Button } from "@/components/ui/button"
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

export default function TariffsPage() {
  const { items: tariffs, upsert, remove } = useCollection(STORAGE_KEYS.tariffs)
  const { isAdmin } = useAuth()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  const sorted = [...tariffs].sort((a, b) => a.category.localeCompare(b.category))

  function openNew() {
    setEditing(null)
    setDialogOpen(true)
  }
  function openEdit(t) {
    setEditing(t)
    setDialogOpen(true)
  }
  function handleSave(data) {
    upsert(data)
    toast.success(data.id ? "Tasa actualizada" : "Tasa creada")
  }
  function handleDelete() {
    if (!toDelete) return
    remove(toDelete.id)
    toast.success("Tasa eliminada")
    setToDelete(null)
  }

  return (
    <div>
      <PageHeader
        title="Aranceles"
        description="Tasas de arancel por categoría de producto."
      >
        {isAdmin ? (
          <Button onClick={openNew}>
            <Plus className="size-4" />
            Nueva tasa
          </Button>
        ) : (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3.5" />
            Solo lectura
          </span>
        )}
      </PageHeader>

      <Card className="overflow-hidden p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Categoría</TableHead>
              <TableHead className="text-right">Arancel</TableHead>
              {isAdmin && <TableHead className="w-[1%]" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={isAdmin ? 3 : 2} className="py-12 text-center text-muted-foreground">
                  <Receipt className="mx-auto mb-2 size-8 opacity-40" />
                  No hay tasas registradas.
                </TableCell>
              </TableRow>
            ) : (
              sorted.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.category}</TableCell>
                  <TableCell className="text-right font-mono">
                    {formatPercent(t.dutyRate)}
                  </TableCell>
                  {isAdmin && (
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(t)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setToDelete(t)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {isAdmin && (
        <>
          <TariffDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            tariff={editing}
            existing={tariffs}
            onSave={handleSave}
          />
          <ConfirmDialog
            open={!!toDelete}
            onOpenChange={(o) => !o && setToDelete(null)}
            title="Eliminar tasa"
            description={`¿Eliminar la tasa de "${toDelete?.category}"? Los productos de esa categoría quedarán sin arancel en el cálculo.`}
            confirmLabel="Eliminar"
            destructive
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  )
}
