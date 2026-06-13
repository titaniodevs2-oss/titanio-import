// Helpers de dominio para envíos.

// Genera la siguiente referencia "IMP-000X" a partir de las existentes.
export function nextReference(shipments) {
  let max = 0
  for (const s of shipments) {
    const m = /^IMP-(\d+)$/.exec(s.reference || "")
    if (m) max = Math.max(max, parseInt(m[1], 10))
  }
  const next = max + 1
  return `IMP-${String(next).padStart(4, "0")}`
}
