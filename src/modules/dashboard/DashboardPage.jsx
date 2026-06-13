import { useMemo } from "react"
import { Link } from "react-router-dom"
import { Package, Truck, Receipt, Coins, ArrowRight } from "lucide-react"
import { STORAGE_KEYS, SHIPMENT_STATUSES } from "@/lib/constants"
import { useCollection } from "@/hooks/useCollection"
import { useAuth } from "@/context/AuthContext"
import { calcularCostoImportacion } from "@/lib/tariffs"
import { formatCurrency, formatNumber } from "@/lib/format"
import PageHeader from "@/components/PageHeader"
import StatusBadge from "@/components/StatusBadge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function DashboardPage() {
  const { items: products } = useCollection(STORAGE_KEYS.products)
  const { items: shipments } = useCollection(STORAGE_KEYS.shipments)
  const { items: tariffs } = useCollection(STORAGE_KEYS.tariffs)
  const { user } = useAuth()

  const totals = useMemo(() => {
    const byStatus = Object.fromEntries(SHIPMENT_STATUSES.map((s) => [s.value, 0]))
    let arancel = 0
    let importTotal = 0
    for (const s of shipments) {
      byStatus[s.status] = (byStatus[s.status] ?? 0) + 1
      const { totales } = calcularCostoImportacion(s, { products, tariffs })
      arancel += totales.arancel
      importTotal += totales.total
    }
    return { byStatus, arancel, importTotal }
  }, [shipments, products, tariffs])

  const stats = [
    {
      label: "Productos",
      value: formatNumber(products.length),
      icon: Package,
      to: "/mercancia",
    },
    {
      label: "Envíos",
      value: formatNumber(shipments.length),
      icon: Truck,
      to: "/envios",
    },
    {
      label: "Arancel acumulado",
      value: formatCurrency(totals.arancel),
      icon: Coins,
      to: "/envios",
    },
    {
      label: "Costo total importación",
      value: formatCurrency(totals.importTotal),
      icon: Receipt,
      to: "/aranceles",
    },
  ]

  const shortcuts = [
    { to: "/mercancia", label: "Mercancía", desc: "Catálogo de productos", icon: Package },
    { to: "/envios", label: "Envíos", desc: "Seguimiento de ruta", icon: Truck },
    { to: "/aranceles", label: "Aranceles", desc: "Tasas por categoría", icon: Receipt },
  ]

  return (
    <div>
      <PageHeader
        title={`Hola, ${user?.name?.split(" ")[0] ?? ""}`}
        description="Resumen general de la operación de importaciones."
      />

      {/* Contadores */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to}>
            <Card className="transition-colors hover:border-primary/40">
              <CardContent className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight">{s.value}</p>
                </div>
                <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="size-5" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Envíos por estado */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Envíos por estado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SHIPMENT_STATUSES.map((s) => (
                <div
                  key={s.value}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <StatusBadge status={s.value} />
                  <span className="text-lg font-semibold">
                    {totals.byStatus[s.value] ?? 0}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Accesos directos */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Accesos directos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {shortcuts.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
              >
                <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <s.icon className="size-4" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{s.label}</div>
                  <div className="text-xs text-muted-foreground">{s.desc}</div>
                </div>
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
