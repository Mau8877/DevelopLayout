# UT-HUI-CONFIGURACION-SEG-01 — Verificación de seguridad

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-CONFIGURACION-SEG-01` |
| **Nombre** | Verificación de seguridad |
| **Historia** | HU-INICIAL-Configuracion-SEG |
| **Depende de** | `UT-HUI-CONFIGURACION-BE-01`, `UT-HUI-CONFIGURACION-BE-02` |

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
| A01 | Cumple | `setup-env.test.mjs`: rechaza el superusuario y el dueño de la base |
| A02 | Cumple | `compose-seguridad.test.mjs`, `alertas.test.mjs` y `pnpm test:prod` |
| A03 | No aplica | La historia solo valida la configuración. |
| A04 | Cumple | `setup-env.test.mjs`: la comprobación no imprime valores |
| A05 | No aplica | La historia solo valida la configuración. |
| A06 | Cumple | Sección de Seguridad de la historia, cubierta por CA01 y CA02 |
| A07 | No aplica | La historia solo valida la configuración. |
| A08 | Cumple | Producción exige la versión de sus imágenes (`compose-seguridad.test.mjs`) |
| A09 | No aplica | La historia solo valida la configuración. |
| A10 | No aplica | La historia solo valida la configuración. |
| API1 | No aplica | La historia solo valida la configuración. |
| API2 | No aplica | La historia solo valida la configuración. |
| API3 | No aplica | La historia solo valida la configuración. |
| API4 | No aplica | La historia solo valida la configuración. |
| API5 | No aplica | La historia solo valida la configuración. |
| API6 | No aplica | La historia solo valida la configuración. |
| API7 | No aplica | La historia solo valida la configuración. |
| API8 | Cumple | `pnpm test:prod` |
| API9 | Cumple | `OpenApiContractTest`: el contrato no cambió |
| API10 | No aplica | La historia solo valida la configuración. |

**Hallazgos:** H-16 y H-19 del informe.
**Sin verificar:** nada de lo que cambia esta historia.
