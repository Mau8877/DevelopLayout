# UT-HUI-CARGA-FE-01 — Esqueleto de pantalla y layout único

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-CARGA-FE-01` |
| **Nombre** | Esqueleto de pantalla y layout único |
| **Historia** | HU-INICIAL-Carga-FE |
| **Depende de** | — |

## Antes de implementar

[RUTAS_NAVEGACION_FRONTEND.md](../../../../.claude/rules/frontend/RUTAS_NAVEGACION_FRONTEND.md)
y [COMPONENTIZACION_FRONTEND.md](../../../../.claude/rules/frontend/COMPONENTIZACION_FRONTEND.md).

## Solicitud de negocio

Al elegir una pantalla por primera vez no se veía que nada estuviera cargando.

## Objetivo

Que toda pantalla aparezca al instante, con esqueleto mientras carga.

## Alcance

- `PageSkeleton` genérico y `defaultPendingComponent` con esperas en `0`.
- El layout pasa a `_authenticated.tsx`; `_admin.tsx` queda solo con su guard.
- Cada ruta privada declara `staticData.breadcrumb`.

Archivos esperados (crear/tocar), bajo `projects/frontend/`:
`src/components/ui/page-skeleton.tsx` y su prueba, `src/main.tsx`,
`src/routes/_authenticated.tsx` y sus hijas, `src/layouts/LayoutPorRol.tsx`,
`src/layouts/titulosDeRuta.test.ts`, `src/shared/language/{es,en}.json` y
`e2e/carga.spec.ts`.

## Seguridad

A01: el guard de administrador no cambia. El esqueleto no muestra datos.

## Fuera de alcance (no tocar)

Los hooks de `api/`, las tablas, el backend y `projects/mobile/`.

## Resultado esperado

Al elegir una opción del menú se ve su pantalla enseguida.

## Validación

1. `pnpm test` en `projects/frontend`.
2. `pnpm test:e2e` desde la raíz: `carga.spec.ts` retiene el código y los datos
   y comprueba los dos momentos.
3. Acceso denegado: un usuario sin rol de administrador que abre `/users` termina
   en `/dashboard` (`administracion.spec.ts`).
