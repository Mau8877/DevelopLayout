# UT-HUI-SUMINISTRO-BE-01 — Huella de la herramienta de compilación

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-SUMINISTRO-BE-01` |
| **Nombre** | Huella de la herramienta de compilación |
| **Historia** | HU-INICIAL-Suministro-BE |
| **Depende de** | — |

## Antes de implementar

[CI_CD.md](../../../../.claude/rules/CI_CD.md).

## Solicitud de negocio

La herramienta se descargaba sin comprobarla.

## Objetivo

Una descarga alterada detiene la compilación.

## Alcance

Huella SHA-256 de Maven, y el paso de la integración continua que falla sin recurrir a otro Maven.

Archivos esperados (crear/tocar):

- `projects/backend/.mvn/wrapper/maven-wrapper.properties`
- `.github/workflows/ci.yml`
- `scripts/seguridad/ci-seguridad.test.mjs`

## Seguridad

A03 y A08.

## Fuera de alcance (no tocar)

Las dependencias del proyecto.

## Resultado esperado

Con otra huella no se compila.

## Validación

1. `pnpm test:scripts`.
2. Abuso rechazado: con una huella alterada, `mvnw` y `mvnw.cmd` fallan.
