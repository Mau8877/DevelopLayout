---
globs: projects/frontend/**/*
---

# Rutas y Navegación — Frontend

## Setup (ya instalado)

`@tanstack/router-plugin` está en `package.json` (devDependency) y
registrado en `vite.config.ts`, **antes** que `react()` en el array de
`plugins` (orden requerido: el plugin de rutas genera `routeTree.gen.ts`
antes de que el plugin de React procese los archivos):

```ts
import { tanstackRouter } from '@tanstack/router-plugin/vite'

plugins: [
  tanstackRouter({
    target: 'react',
    autoCodeSplitting: true,
    routesDirectory: './src/routes',
    generatedRouteTree: './src/routeTree.gen.ts',
  }),
  react(),
  tailwindcss(),
],
```

- Se usa `@tanstack/router-plugin` (no `@tanstack/router-vite-plugin`) — a
  la fecha de instalación, `router-vite-plugin` es solo un wrapper fino que
  reexporta `router-plugin`; se fue directo a la fuente. Si en el futuro
  esto cambia (deprecación, un paquete reemplaza al otro), se verifica de
  nuevo contra la documentación oficial de la versión instalada antes de
  asumir que sigue siendo así.
- `routeTree.gen.ts` se regenera solo en cada `pnpm dev`/`pnpm build` — no
  se edita a mano y **sí se commitea**: `pnpm build` corre `tsc -b` antes que
  Vite, así que un checkout limpio lo necesita para compilar.
- `main.tsx` monta `<RouterProvider router={router} />` (con
  `createRouter({ routeTree })` y el `declare module` de registro de tipos
  que pide TanStack Router), no `<App />` — ese componente boilerplate de
  Vite ya no existe en el proyecto.

## URL en inglés

**Toda URL de la web va en inglés y en kebab-case** (`/users`, `/my-sessions`),
aunque lo que se ve en la pantalla esté en el idioma de la persona: el título sale
de los archivos de idioma y la URL no cambia con él. Como la URL la define el
nombre del archivo, los archivos de `routes/` también van en inglés.

> La migración de lo escrito antes es
> [HU-INICIAL-Convenciones](../../../docs/HistoriasDeUsuario/HU-INICIAL-Convenciones.md).

## File-based routing

- Carpeta `src/routes/`, un archivo por ruta.
- Convenciones de nombre (las de TanStack Router):
  - `__root.tsx` → layout raíz de toda la app.
  - `index.tsx` → ruta `/` dentro de su carpeta.
  - `$param.tsx` → segmento dinámico (`usuarios/$id.tsx` → `/usuarios/:id`).
  - `_layout.tsx` (prefijo `_`) → layout "pathless" que envuelve rutas
    hermanas sin agregar segmento a la URL — es el mecanismo para agrupar
    rutas bajo un layout común (ver [Layouts por rol](#layouts-por-rol)).
  - `route.tsx` dentro de una carpeta → layout de esa carpeta específica.

## Guard genérico para rutas protegidas

Se define **una sola vez**, no se reimplementa por feature. Vive como un
layout pathless que envuelve todas las rutas privadas:

```
src/routes/
├── __root.tsx
├── _authenticated.tsx        # guard: valida sesión, si no hay -> redirect a /login
├── _authenticated/
│   ├── _admin.tsx            # solo SUPER_ADMIN
│   ├── _admin/               # users.tsx, user-sessions.tsx, audit-log.tsx
│   ├── dashboard.tsx
│   ├── my-sessions.tsx
│   └── change-password.tsx
└── login.tsx                 # pública (como forgot-password, reset-password y accept-invitation)
```

`_authenticated.tsx` usa el hook `beforeLoad` de TanStack Router para
verificar sesión (`ensureSession`, contra `GET /auth/me`; el cliente no puede
leer los tokens) antes de renderizar cualquier ruta hija, y hace
`throw redirect({ to: '/login' })` si no hay sesión. `ensureSession` usa
`retry: false`: repetir un 401 gasta otro refresh de la cuota por IP. **Cualquier ruta
nueva que necesite autenticación se agrega dentro de `_authenticated/`** —
no se copia la validación de sesión adentro de cada ruta nueva.

> **Un layout pathless SIEMPRE necesita al menos un hijo.** Si
> `_authenticated.tsx` no tiene ninguna ruta dentro de `_authenticated/`, el
> generador de TanStack Router falla con
> `Conflicting configuration paths were found for the following routes: "/", "/"`
> — un layout pathless sin hijos resuelve su propio `fullPath` como `/`, lo
> que choca con `index.tsx`. No es un bug, es cómo funciona el file-based
> routing de esta librería. Por eso hoy existe
> `_authenticated/dashboard.tsx` — una pantalla mínima, no una feature real, que
> le da al guard un hijo válido. **Se
> reemplaza (o se le suman hermanos al lado) en cuanto exista la primera
> feature real detrás del login** — no se borra sin poner al menos otra
> ruta hija en su lugar, o el build vuelve a romperse por el mismo motivo.

## Layouts por rol

Distintos layouts según el rol del usuario autenticado (ej. layout admin vs.
layout usuario común, ver [SEGURIDAD_AUTH_BACKEND.md](../backend/SEGURIDAD_AUTH_BACKEND.md)
para el esquema de roles del lado del backend — el frontend usa el mismo
`role` que viaja en el JWT/en la respuesta de login).

- `src/layouts/{rol}/{Rol}Layout.tsx` (ej. `admin/AdminLayout.tsx`,
  `usuario/UsuarioLayout.tsx`, ya scaffoldeados como ejemplo de referencia)
  — una subcarpeta por rol con su layout, sus `navItems` (`{rol}NavItems.ts`)
  y sus tipos (`{rol}Types.ts`), no un único layout con `if (role === 'ADMIN')`
  esparcido dentro (eso se vuelve ilegible apenas se agregan dos roles más).
  Cada `{Rol}Layout` es un wrapper delgado sobre el `AppShell` genérico de
  `components/layout/` (ver
  [ESTADO_GLOBAL_FRONTEND.md](ESTADO_GLOBAL_FRONTEND.md) para dónde vive el
  estado de sidebar/tema que `AppShell` consume) — le pasa su `appName` y
  `navItems` propios, nunca al revés (`AppShell` no conoce roles).
- **El layout se monta una sola vez**, en `_authenticated.tsx`, para todas las
  pantallas privadas: `layouts/LayoutPorRol.tsx` elige el del usuario. Así el
  menú y la cabecera no se vuelven a montar al navegar, y el esqueleto de carga
  aparece dentro de ellos. Una ruta **no** monta un layout.
- El título de cada pantalla es el `staticData.breadcrumb` de su ruta, que es
  obligatorio: `layouts/titulosDeRuta.test.ts` falla si falta o si una ruta
  monta un layout.
- **Quién puede entrar se decide por carpeta**, no por el layout:
  `_authenticated/_admin.tsx` es un layout pathless que solo tiene el guard
  (`beforeLoad` manda a `/dashboard` a quien no es `SUPER_ADMIN`). Toda pantalla
  de administrador va dentro de `_authenticated/_admin/`; las comunes
  (`/dashboard`, `/my-sessions`, `/change-password`), directo en
  `_authenticated/`. Un rol nuevo agrega su layout en `LayoutPorRol` y su grupo
  de rutas con su guard.
- El menú lateral navega con `Link` (sin recargar la app).
- Los layouts de rol conectan "Cerrar sesión" (`useLogout`) y se lo pasan a
  `AppShell` como `onLogout`.
- Los `navItems` solo enlazan rutas que existen. Guardan la clave de idioma de su
  etiqueta (`clave`) y `useMenuTraducido` (`layouts/navegacion/`) la traduce.
- `staticData.breadcrumb` es una clave de idioma (`shared:navegacion.usuarios`).
- El layout no vuelve a validar el rol contra el backend en cada render —
  confía en el rol resuelto una vez por el guard de `_authenticated.tsx` (o
  por el hook de sesión que este consulte), para no repetir la misma
  verificación en cascada.

## Carga: la pantalla aparece al instante (obligatorio)

Al navegar, la persona ve **de inmediato** que cambió de pantalla. Nunca queda
la anterior congelada, ni una página en blanco, mientras algo carga.

| Qué está cargando | Qué se ve | Quién lo pone |
| --- | --- | --- |
| El código de la pantalla (cada ruta se descarga aparte) | Título y menú de la pantalla nueva, y `PageSkeleton` en el contenido | El router (`defaultPendingComponent` en `main.tsx`): **no se repite por ruta** |
| Los datos de la pantalla | La pantalla real (título, filtros, botones y encabezados) con **esqueletos donde irán los datos** | Cada pantalla |

- `defaultPendingMs` y `defaultPendingMinMs` valen `0`: sin espera antes de
  mostrar el esqueleto y sin duración mínima que frene una carga rápida.
- Una tabla o una lista de tarjetas recibe `isLoading={consulta.isPending}`
  (`DataTable` y `DataCards` ya dibujan sus esqueletos). Otro contenido que
  espera datos usa `Skeleton` con una forma parecida a lo que reemplaza.
- **La pantalla no se reemplaza entera** por un esqueleto, un spinner o un
  «Cargando...» mientras llegan los datos: solo la parte que depende de ellos.
- Nada que dependa de los datos se muestra como si ya hubiera cargado: ni
  «no hay resultados» ni totales en cero. Una acción que necesita el dato queda
  deshabilitada hasta que llega.
- Los datos no se piden en un `loader` de la ruta: eso dejaría la pantalla sin
  aparecer hasta tenerlos. Se piden con los hooks de `api/`.
- Un botón que envía muestra su propio estado y queda deshabilitado.
- Pruebas: `e2e/carga.spec.ts` retiene el código y los datos y comprueba los dos
  momentos. **Una pantalla nueva con datos se agrega a su lista.**
