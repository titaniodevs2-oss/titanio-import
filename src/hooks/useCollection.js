import { useCallback, useState } from "react"
import {
  getCollection,
  upsert as storageUpsert,
  remove as storageRemove,
  saveCollection,
} from "@/lib/storage"

// Hook para leer/escribir una colección de localStorage manteniendo estado
// de React sincronizado. Toda escritura pasa por la capa de storage.
export function useCollection(key) {
  const [items, setItems] = useState(() => getCollection(key))

  const refresh = useCallback(() => {
    setItems(getCollection(key))
  }, [key])

  const upsert = useCallback(
    (item) => {
      const record = storageUpsert(key, item)
      setItems(getCollection(key))
      return record
    },
    [key],
  )

  const remove = useCallback(
    (id) => {
      storageRemove(key, id)
      setItems(getCollection(key))
    },
    [key],
  )

  const replaceAll = useCallback(
    (next) => {
      saveCollection(key, next)
      setItems(getCollection(key))
    },
    [key],
  )

  return { items, refresh, upsert, remove, replaceAll }
}
