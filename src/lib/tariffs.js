// Cálculo de costo de importación / nacionalización.
// Función pura: recibe los datos que necesita por parámetro (testeable a ojo).

import { VAT_RATE, STORAGE_KEYS } from "./constants"
import { getCollection } from "./storage"

// Devuelve la tasa de arancel (decimal) para una categoría dada.
export function dutyRateForCategory(category, tariffs) {
  const t = tariffs.find((x) => x.category === category)
  return t ? t.dutyRate : 0
}

// Calcula el desglose de un solo producto incluido en un envío.
//   valorMercancia = quantity * unitValue
//   arancel        = valorMercancia * dutyRate
//   base           = valorMercancia + arancel
//   iva            = base * VAT_RATE
//   totalProducto  = base + iva
export function calcularCostoProducto(product, tariffs, vatRate = VAT_RATE) {
  const valorMercancia = (product.quantity || 0) * (product.unitValue || 0)
  const dutyRate = dutyRateForCategory(product.category, tariffs)
  const arancel = valorMercancia * dutyRate
  const base = valorMercancia + arancel
  const iva = base * vatRate
  const total = base + iva
  return { product, valorMercancia, dutyRate, arancel, base, iva, total }
}

// Calcula el costo total de un envío sumando el desglose de cada producto.
// Recibe los datos por parámetro; si no se pasan, los lee del storage.
export function calcularCostoImportacion(
  shipment,
  {
    products = getCollection(STORAGE_KEYS.products),
    tariffs = getCollection(STORAGE_KEYS.tariffs),
    vatRate = VAT_RATE,
  } = {},
) {
  const ids = shipment?.productIds ?? []
  const lineas = ids
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
    .map((p) => calcularCostoProducto(p, tariffs, vatRate))

  const totales = lineas.reduce(
    (acc, l) => ({
      valorMercancia: acc.valorMercancia + l.valorMercancia,
      arancel: acc.arancel + l.arancel,
      base: acc.base + l.base,
      iva: acc.iva + l.iva,
      total: acc.total + l.total,
    }),
    { valorMercancia: 0, arancel: 0, base: 0, iva: 0, total: 0 },
  )

  return { lineas, totales }
}
