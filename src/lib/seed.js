// Siembra de datos de ejemplo en el primer arranque.
// Se ejecuta antes del primer render (ver main.jsx) para no bloquear la UI.

import { STORAGE_KEYS, SHIPMENT_STATUS_ORDER } from "./constants"
import { getItem, setItem, getCollection, removeItem } from "./storage"

const uid = () => crypto.randomUUID()

// Versión del seed. Súbela al cambiar los datos de ejemplo para que el
// storage se vuelva a sembrar en el próximo arranque.
const SEED_VERSION = 2

// Construye el historial de un envío hasta el estado indicado, con fechas
// escalonadas hacia atrás desde "ahora".
function buildHistory(targetStatus) {
  const idx = SHIPMENT_STATUS_ORDER.indexOf(targetStatus)
  const steps = SHIPMENT_STATUS_ORDER.slice(0, idx + 1)
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  return steps.map((status, i) => ({
    status,
    // El primer estado es el más antiguo.
    date: new Date(now - (steps.length - 1 - i) * 3 * dayMs).toISOString(),
  }))
}

export function seedIfEmpty() {
  const hasUsers = getCollection(STORAGE_KEYS.users).length > 0
  const sameVersion = getItem(STORAGE_KEYS.seedVersion) === SEED_VERSION
  // Ya sembrado y con la versión actual de datos: no hacer nada.
  if (hasUsers && sameVersion) return

  // Reseed: los IDs de usuario se regeneran, así que cerramos cualquier
  // sesión existente para evitar quedar con una sesión huérfana.
  removeItem(STORAGE_KEYS.session)

  // --- Usuarios ---
  const adminId = uid()
  const operadorId = uid()
  const users = [
    {
      id: adminId,
      username: "admin",
      password: "admin123",
      name: "Ana Administradora",
      role: "admin",
    },
    {
      id: operadorId,
      username: "operador",
      password: "operador123",
      name: "Oscar Operador",
      role: "operador",
    },
  ]

  // --- Aranceles por categoría (productos de ferretería) ---
  const tariffs = [
    { id: uid(), category: "Herramientas eléctricas", dutyRate: 0.1 },
    { id: uid(), category: "Herramientas manuales", dutyRate: 0.08 },
    { id: uid(), category: "Tornillería y fijaciones", dutyRate: 0.05 },
    { id: uid(), category: "Plomería", dutyRate: 0.12 },
    { id: uid(), category: "Material eléctrico", dutyRate: 0.15 },
    { id: uid(), category: "Pinturas y adhesivos", dutyRate: 0.18 },
  ]

  // --- Productos (ferretería) ---
  const products = [
    {
      id: uid(),
      sku: "FER-HE-001",
      name: "Taladro percutor 750W",
      category: "Herramientas eléctricas",
      quantity: 40,
      unitValue: 55,
      originCountry: "China",
      weightKg: 2.3,
    },
    {
      id: uid(),
      sku: "FER-HM-014",
      name: "Juego de llaves combinadas (12 pzas)",
      category: "Herramientas manuales",
      quantity: 120,
      unitValue: 18,
      originCountry: "Taiwán",
      weightKg: 1.5,
    },
    {
      id: uid(),
      sku: "FER-TF-007",
      name: "Tornillos autorroscantes (caja 1000)",
      category: "Tornillería y fijaciones",
      quantity: 300,
      unitValue: 6.5,
      originCountry: "China",
      weightKg: 3,
    },
    {
      id: uid(),
      sku: "FER-PL-002",
      name: 'Tubo PVC 1" (tramo 6 m)',
      category: "Plomería",
      quantity: 200,
      unitValue: 4.2,
      originCountry: "México",
      weightKg: 2.8,
    },
    {
      id: uid(),
      sku: "FER-EL-021",
      name: "Cable THHN 12 AWG (rollo 100 m)",
      category: "Material eléctrico",
      quantity: 80,
      unitValue: 32,
      originCountry: "China",
      weightKg: 5.5,
    },
    {
      id: uid(),
      sku: "FER-PA-033",
      name: "Pintura esmalte anticorrosivo (galón)",
      category: "Pinturas y adhesivos",
      quantity: 150,
      unitValue: 14,
      originCountry: "Estados Unidos",
      weightKg: 4,
    },
  ]

  // --- Envíos en distintos estados ---
  const shipments = [
    {
      id: uid(),
      reference: "IMP-0001",
      productIds: [products[0].id, products[1].id],
      status: "en_transito",
      assignedToUserId: operadorId,
      destination: "Bodega Central — CDMX",
      history: buildHistory("en_transito"),
      createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    },
    {
      id: uid(),
      reference: "IMP-0002",
      productIds: [products[3].id],
      status: "en_aduana",
      assignedToUserId: null,
      destination: "Cliente: Manufacturas del Norte",
      history: buildHistory("en_aduana"),
      createdAt: new Date(Date.now() - 9 * 86400000).toISOString(),
    },
    {
      id: uid(),
      reference: "IMP-0003",
      productIds: [products[2].id, products[4].id, products[5].id],
      status: "entregado",
      assignedToUserId: adminId,
      destination: "Sucursal Guadalajara",
      history: buildHistory("entregado"),
      createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
    },
  ]

  setItem(STORAGE_KEYS.users, users)
  setItem(STORAGE_KEYS.tariffs, tariffs)
  setItem(STORAGE_KEYS.products, products)
  setItem(STORAGE_KEYS.shipments, shipments)
  setItem(STORAGE_KEYS.seedVersion, SEED_VERSION)
}
