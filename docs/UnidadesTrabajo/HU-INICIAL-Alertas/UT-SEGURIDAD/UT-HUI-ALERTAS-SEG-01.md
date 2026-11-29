# UT-HUI-ALERTAS-SEG-01 — Verificación de seguridad

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-ALERTAS-SEG-01` |
| **Nombre** | Verificación de seguridad |
| **Historia** | HU-INICIAL-Alertas-SEG |
| **Depende de** | `UT-HUI-ALERTAS-BE-01`, `UT-HUI-ALERTAS-BE-02` |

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
| A01 | No aplica | La historia no tiene ese flujo. |
| A02 | Cumple | `pnpm test:prod` y `alertas.test.mjs`: en producción exige destino y no publica puertos |
| A03 | Cumple | Imagen con versión fija (`alertas.test.mjs`) |
| A04 | Cumple | `alertas.test.mjs`: cifrado obligatorio por defecto y la contraseña fuera de la configuración |
| A05 | Cumple | `alertas.test.mjs`: un valor con comillas o saltos de línea no agrega claves |
| A06 | Cumple | Sección de Seguridad de la historia, cubierta por CA02 |
| A07 | No aplica | La historia no tiene ese flujo. |
| A08 | No aplica | La historia no tiene ese flujo. |
| A09 | Cumple | `alerts.test.yml`, `MetricasDeSeguridadTest`, correo de una alerta real y contador sin etiquetas (`LoginAttemptServiceTest`) |
| A10 | No aplica | La historia no tiene ese flujo. |
| API1 | No aplica | La historia no tiene ese flujo. |
| API2 | No aplica | La historia no tiene ese flujo. |
| API3 | No aplica | La historia no tiene ese flujo. |
| API4 | No aplica | La historia no tiene ese flujo. |
| API5 | No aplica | La historia no tiene ese flujo. |
| API6 | No aplica | La historia no tiene ese flujo. |
| API7 | No aplica | La historia no tiene ese flujo. |
| API8 | No aplica | La historia no tiene ese flujo. |
| API9 | Cumple | `OpenApiContractTest`: el contrato no cambió |
| API10 | No aplica | La historia no tiene ese flujo. |

**Hallazgos:** H-20 del informe.
**Sin verificar:** nada de lo que cambia esta historia.
