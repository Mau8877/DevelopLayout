# UT-HUI-ENDURECIMIENTO-BE-02 — Análisis de las dependencias de compilación

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-ENDURECIMIENTO-BE-02` |
| **Nombre** | Análisis de las dependencias de compilación |
| **Historia** | HU-INICIAL-Endurecimiento-BE |
| **Depende de** | — |

## Antes de implementar

[CI_CD.md](../../../../.claude/rules/CI_CD.md#herramientas-de-compilación).

## Solicitud de negocio

Nada revisaba las herramientas que construyen lo que se entrega.

## Objetivo

Un comando que las analiza y falla ante lo grave que se puede corregir.

## Alcance

Archivos esperados (crear/tocar): `scripts/seguridad/dependencias-build.mjs`, su
prueba, `volcar-dependencias.gradle`, `dependencias-aceptadas.json`,
`package.json` y `projects/backend/pom.xml`.

## Seguridad

A03. Trivy se usa fijado por digest. Una excepción se anota hallazgo por hallazgo.

## Fuera de alcance (no tocar)

Versiones de Android Gradle Plugin, Kotlin o Flutter, y el CI.

## Resultado esperado

`pnpm audit:build` termina sin hallazgos altos o críticos pendientes en lo que se
entrega ni en lo que se ejecuta.

## Validación

1. `pnpm test:scripts`.
2. `pnpm audit:build` pasa.
3. Al quitar una anotación de la lista, falla.
4. Con las versiones nuevas: `./mvnw clean package`, `checkstyle:check`, las
   pruebas y `spring-boot:run`.
