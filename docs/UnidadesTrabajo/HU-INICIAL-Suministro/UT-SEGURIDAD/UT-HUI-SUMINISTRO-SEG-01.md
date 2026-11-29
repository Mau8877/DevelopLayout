# UT-HUI-SUMINISTRO-SEG-01 — Verificación de seguridad

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-SUMINISTRO-SEG-01` |
| **Nombre** | Verificación de seguridad |
| **Historia** | HU-INICIAL-Suministro-SEG |
| **Depende de** | `UT-HUI-SUMINISTRO-BE-01`, `UT-HUI-SUMINISTRO-BE-02` |

## Antes de implementar

[SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Solicitud de negocio

Comprobar con evidencia lo que construye la historia.

## Objetivo

La tabla de controles de la historia, completa.

## Alcance

Revisar lo que construyeron las demás unidades y sus pruebas de abuso. La
evidencia del sistema completo está en el
[informe](../../../seguridad/AUDITORIA_OWASP.md).

Archivos esperados (crear/tocar): esta ficha.

## Seguridad

Es el objeto de la unidad.

## Fuera de alcance (no tocar)

Controles que esta historia no cambia.

## Resultado esperado

La tabla de abajo, sin ningún `No cumple`.

## Validación

1. Los comandos de [Cómo repetir las comprobaciones](../../../seguridad/AUDITORIA_OWASP.md#cómo-repetir-las-comprobaciones).

## Resultado de la verificación

No toca mobile: no aplica MASVS.

| Control | Estado | Evidencia |
| --- | --- | --- |
| A01 | No aplica | La historia solo cambia cómo se construye. |
| A02 | No aplica | La historia solo cambia cómo se construye. |
| A03 | Cumple | Huella alterada: la compilación falla. `pnpm audit:build` (control detectado). Lo pendiente en herramientas es P-11 |
| A04 | No aplica | La historia solo cambia cómo se construye. |
| A05 | No aplica | La historia solo cambia cómo se construye. |
| A06 | Cumple | Sección de Seguridad de la historia, cubierta por CA01 y CA02 |
| A07 | No aplica | La historia solo cambia cómo se construye. |
| A08 | Cumple | `ci-seguridad.test.mjs`: huella fijada y la integración continua falla si no coincide |
| A09 | No aplica | La historia solo cambia cómo se construye. |
| A10 | Cumple | Con una huella alterada, `mvnw` falla; `dependencias-build.test.mjs`: falla si el caso de control no aparece |
| API1 | No aplica | La historia solo cambia cómo se construye. |
| API2 | No aplica | La historia solo cambia cómo se construye. |
| API3 | No aplica | La historia solo cambia cómo se construye. |
| API4 | No aplica | La historia solo cambia cómo se construye. |
| API5 | No aplica | La historia solo cambia cómo se construye. |
| API6 | No aplica | La historia solo cambia cómo se construye. |
| API7 | No aplica | La historia solo cambia cómo se construye. |
| API8 | No aplica | La historia solo cambia cómo se construye. |
| API9 | Cumple | `OpenApiContractTest`: el contrato no cambió |
| API10 | No aplica | La historia solo cambia cómo se construye. |

**Hallazgos:** H-14 y H-21 del informe.
**Sin verificar:** nada de lo que cambia esta historia.
