# Titanio Imports

MVP web para la gestión de mercancía importada: catálogo de productos, seguimiento
de ruta de envíos, asignación de responsables y cálculo de costos de nacionalización
(arancel + IVA). **Sin backend** — toda la persistencia es `localStorage`.

## Stack

- React + Vite
- Tailwind CSS v4 + shadcn/ui
- React Router
- lucide-react (iconos)
- Idioma: español

## Cómo correr

```bash
npm install
npm run dev      # servidor de desarrollo
npm run build    # build de producción
```

## Cuentas sembradas (seed)

Al primer arranque, si `localStorage` está vacío, se siembran datos de ejemplo
(usuarios, productos, aranceles y envíos en distintos estados).

| Rol      | Usuario    | Contraseña    |
|----------|------------|---------------|
| Admin    | `admin`    | `admin123`    |
| Operador | `operador` | `operador123` |

> El **operador** puede gestionar mercancía, envíos y asignaciones, pero **no**
> puede editar la tabla de aranceles (solo lectura). Solo el **admin** la edita.

Para reiniciar los datos: borra el `localStorage` del sitio en las DevTools del
navegador y recarga.

## Estructura

```
src/
  components/        # layout, componentes compartidos y ui/ (shadcn)
  context/           # AuthContext (sesión + login/logout)
  hooks/             # useCollection (estado sincronizado con localStorage)
  lib/               # storage, constants, seed, tariffs (cálculo), format
  modules/           # un módulo por feature
    auth/  dashboard/  products/  shipments/  tariffs/
```

### Capa de datos

Ningún componente toca `localStorage` directamente: todo pasa por
`src/lib/storage.js` (`getCollection`, `saveCollection`, `upsert`, `remove`).
Los IDs se generan con `crypto.randomUUID()`.

### Configuración

- `src/lib/constants.js` — `VAT_RATE` (IVA), estados de envío y sus etiquetas/colores.
  ⚠️ El valor del IVA (`0.16`) está **pendiente de confirmar con el cliente**.
- El cálculo de nacionalización vive en `src/lib/tariffs.js`
  (`calcularCostoImportacion`), como función pura y reutilizable.
