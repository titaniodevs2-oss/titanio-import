// Helpers de formato para la UI.

const currencyFmt = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

export function formatCurrency(n) {
  return currencyFmt.format(Number.isFinite(n) ? n : 0)
}

export function formatNumber(n) {
  return new Intl.NumberFormat("es-MX").format(Number.isFinite(n) ? n : 0)
}

export function formatPercent(decimal) {
  return `${((decimal || 0) * 100).toLocaleString("es-MX", {
    maximumFractionDigits: 2,
  })}%`
}

export function formatDate(iso) {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}
