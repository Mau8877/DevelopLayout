# UT-HUI-CONFIGURACION-BE-02 — Producción exige versión y destino de alertas

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-CONFIGURACION-BE-02` |
| **Nombre** | Producción exige versión y destino de alertas |
| **Historia** | HU-INICIAL-Configuracion-BE |
| **Depende de** | — |

## Antes de implementar

[CI_CD.md](../../../../.claude/rules/CI_CD.md).

## Solicitud de negocio

Las imágenes quedaban como `latest`.

## Objetivo

Producción no arranca incompleta.

## Alcance

Variables obligatorias en el compose de producción y en lo que lo prueba.

Archivos esperados (crear/tocar):

- `docker-compose.prod.yml`
- `.env.example`
- `.github/workflows/ci.yml`
- `scripts/seguridad/compose-seguridad.test.mjs`
- `scripts/proyecto/ensayo-init.mjs`

## Seguridad

A02 y A08.

## Fuera de alcance (no tocar)

El compose de desarrollo.

## Resultado esperado

Sin esas variables, el compose falla.

## Validación

1. `pnpm test:scripts`.
2. `pnpm test:prod`.
