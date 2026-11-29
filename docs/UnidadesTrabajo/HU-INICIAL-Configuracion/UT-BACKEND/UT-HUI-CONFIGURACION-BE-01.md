# UT-HUI-CONFIGURACION-BE-01 — La comprobación del entorno rechaza el superusuario

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-CONFIGURACION-BE-01` |
| **Nombre** | La comprobación del entorno rechaza el superusuario |
| **Historia** | HU-INICIAL-Configuracion-BE |
| **Depende de** | — |

## Antes de implementar

[BASE_DE_DATOS_PRIVADA_RLS.md](../../../../.claude/rules/backend/BASE_DE_DATOS_PRIVADA_RLS.md).

## Solicitud de negocio

Se aceptaba un backend conectado como superusuario.

## Objetivo

La comprobación falla en ese caso.

## Alcance

Regla nueva en la comprobación de los `.env`.

Archivos esperados (crear/tocar):

- `scripts/proyecto/setup-env.mjs`
- `scripts/proyecto/setup-env.test.mjs`

## Seguridad

A01: sin esto, RLS podía no aplicarse.

## Fuera de alcance (no tocar)

Modificar valores existentes de un `.env`.

## Resultado esperado

`setup:env:check` falla con el superusuario.

## Validación

1. `pnpm test:scripts`.
2. Abuso rechazado: con `postgres` o el dueño como usuario, falla.
