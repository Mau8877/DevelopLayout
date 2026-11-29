# UT-HUI-BASE-BE-08 — La web declara su aislamiento entre orígenes

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-BASE-BE-08` |
| **Nombre** | La web declara su aislamiento entre orígenes |
| **Historia** | HU-INICIAL-Base-BE |
| **Depende de** | — |

## Antes de implementar

[SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Solicitud de negocio

La web no declaraba su aislamiento.

## Objetivo

Las tres cabeceras de aislamiento en producción.

## Alcance

Cabeceras en el proxy de producción y su comprobación. Documentada después de programar, al aplicar las reglas de redacción.

Archivos esperados (crear/tocar):

- `infrastructure/nginx/nginx.prod.conf`
- `scripts/produccion/prod-smoke.mjs`

## Seguridad

A02. Comprobación propia, como pide la regla para un cambio en una historia inicial: los pasos de «Validación».

## Fuera de alcance (no tocar)

El proxy de desarrollo.

## Resultado esperado

La web queda aislada.

## Validación

1. `pnpm test:prod`: comprueba las tres cabeceras.
