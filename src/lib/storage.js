// Única capa de acceso a localStorage. Ningún componente debe tocar
// localStorage directamente: todo pasa por estas funciones.

// Lee un valor crudo (JSON) bajo una clave. Devuelve `fallback` si no existe
// o si el contenido está corrupto.
export function getItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

// Escribe un valor (se serializa a JSON).
export function setItem(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function removeItem(key) {
  localStorage.removeItem(key)
}

// --- Colecciones (entidades guardadas como array JSON) ---

export function getCollection(key) {
  const data = getItem(key, [])
  return Array.isArray(data) ? data : []
}

export function saveCollection(key, items) {
  setItem(key, items)
  return items
}

// Inserta o actualiza un item por id. Si no trae id, genera uno.
// Devuelve el item resultante.
export function upsert(key, item) {
  const items = getCollection(key)
  const record = item.id ? item : { ...item, id: crypto.randomUUID() }
  const idx = items.findIndex((x) => x.id === record.id)
  if (idx === -1) {
    items.push(record)
  } else {
    items[idx] = { ...items[idx], ...record }
  }
  saveCollection(key, items)
  return record
}

// Elimina un item por id. Devuelve la colección resultante.
export function remove(key, id) {
  const items = getCollection(key).filter((x) => x.id !== id)
  saveCollection(key, items)
  return items
}

export function findById(key, id) {
  return getCollection(key).find((x) => x.id === id) ?? null
}
