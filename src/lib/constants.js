// Constantes globales del sistema. Centralizadas en un solo lugar.

// IVA aplicado en el cálculo de nacionalización.
// TODO: confirmar el valor real con el cliente (la spec sugiere 0.16).
export const VAT_RATE = 0.16

// Claves de localStorage (modelo de datos).
export const STORAGE_KEYS = {
  session: "auth:session",
  users: "data:users",
  products: "data:products",
  shipments: "data:shipments",
  tariffs: "data:tariffs",
  seedVersion: "data:seedVersion",
}

// Lista ordenada de estados de envío con su etiqueta legible en español
// y el color del badge. La secuencia define el flujo de "avanzar estado".
export const SHIPMENT_STATUSES = [
  { value: "en_origen", label: "En origen" },
  { value: "en_transito", label: "En tránsito" },
  { value: "en_aduana", label: "En aduana" },
  { value: "liberado", label: "Liberado" },
  { value: "en_bodega", label: "En bodega" },
  { value: "entregado", label: "Entregado" },
]

// Orden de los estados (para avanzar en la secuencia).
export const SHIPMENT_STATUS_ORDER = SHIPMENT_STATUSES.map((s) => s.value)

// Mapa value -> etiqueta para lookups rápidos.
export const SHIPMENT_STATUS_LABELS = Object.fromEntries(
  SHIPMENT_STATUSES.map((s) => [s.value, s.label]),
)

// Clases de Tailwind para el badge de cada estado.
export const SHIPMENT_STATUS_BADGE = {
  en_origen: "bg-slate-100 text-slate-700 border-slate-200",
  en_transito: "bg-blue-100 text-blue-700 border-blue-200",
  en_aduana: "bg-amber-100 text-amber-800 border-amber-200",
  liberado: "bg-violet-100 text-violet-700 border-violet-200",
  en_bodega: "bg-cyan-100 text-cyan-700 border-cyan-200",
  entregado: "bg-emerald-100 text-emerald-700 border-emerald-200",
}

export const ROLES = {
  admin: "Administrador",
  operador: "Operador",
}

// Devuelve el siguiente estado en la secuencia, o null si ya es el último.
export function nextStatus(status) {
  const i = SHIPMENT_STATUS_ORDER.indexOf(status)
  if (i === -1 || i === SHIPMENT_STATUS_ORDER.length - 1) return null
  return SHIPMENT_STATUS_ORDER[i + 1]
}

export function statusLabel(status) {
  return SHIPMENT_STATUS_LABELS[status] ?? status
}
