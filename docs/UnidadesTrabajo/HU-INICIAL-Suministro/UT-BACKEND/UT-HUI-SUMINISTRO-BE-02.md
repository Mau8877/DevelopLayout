# UT-HUI-SUMINISTRO-BE-02 — Revisión de las dependencias de compilación

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-SUMINISTRO-BE-02` |
| **Nombre** | Revisión de las dependencias de compilación |
| **Historia** | HU-INICIAL-Suministro-BE |
| **Depende de** | — |

## Antes de implementar

[CI_CD.md](../../../../.claude/rules/CI_CD.md).

## Solicitud de negocio

Nada revisaba las herramientas que construyen lo que se entrega.

## Objetivo

Un comando que falla ante lo grave.

## Alcance

`pnpm audit:build` y las versiones corregidas de las librerías de los plugins que se ejecutan.

Archivos esperados (crear/tocar):

- `scripts/seguridad/dependencias-build.mjs y su prueba`
- `scripts/seguridad/volcar-dependencias.gradle`
- `scripts/seguridad/dependencias-aceptadas.json`
- `package.json`
- `projects/backend/pom.xml`

## Seguridad

A03.

## Fuera de alcance (no tocar)

Versiones de las herramientas de Android y la integración continua.

## Resultado esperado

La revisión pasa sin hallazgos graves pendientes en lo que se entrega ni en lo que se ejecuta.

## Validación

1. `pnpm test:scripts`.
2. `pnpm audit:build` pasa.
3. Al quitar una anotación de la lista, falla.
4. Con las versiones nuevas: empaquetado, checkstyle, pruebas y arranque del backend.
