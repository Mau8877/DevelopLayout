# UT-HUI-PANTALLAPROTEGIDA-SEG-01 — Verificación de seguridad

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-PANTALLAPROTEGIDA-SEG-01` |
| **Nombre** | Verificación de seguridad |
| **Historia** | HU-INICIAL-PantallaProtegida-SEG |
| **Depende de** | `UT-HUI-PANTALLAPROTEGIDA-MOB-01` |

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

No toca el backend: no aplica API Security Top 10.

| Control | Estado | Evidencia |
| --- | --- | --- |
| A01 | No aplica | La historia solo protege lo que se ve en pantalla. |
| A02 | Cumple | La protección se activa en toda versión que no es de depuración (`plataforma_segura_test.dart`) |
| A03 | No aplica | La historia solo protege lo que se ve en pantalla. |
| A04 | No aplica | La historia solo protege lo que se ve en pantalla. |
| A05 | No aplica | La historia solo protege lo que se ve en pantalla. |
| A06 | Cumple | Sección de Seguridad de la historia, cubierta por CA01 |
| A07 | No aplica | La historia solo protege lo que se ve en pantalla. |
| A08 | No aplica | La historia solo protege lo que se ve en pantalla. |
| A09 | No aplica | La historia solo protege lo que se ve en pantalla. |
| A10 | No aplica | La historia solo protege lo que se ve en pantalla. |
| STORAGE | No verificado | Android comprobado en un teléfono. Falta iOS: compilar y probar en una Mac |
| CRYPTO | No aplica | La historia solo protege lo que se ve en pantalla. |
| AUTH | No aplica | La historia solo protege lo que se ve en pantalla. |
| NETWORK | No aplica | La historia solo protege lo que se ve en pantalla. |
| PLATFORM | No verificado | Android comprobado en un teléfono. Falta iOS |
| CODE | No aplica | La historia solo protege lo que se ve en pantalla. |
| RESILIENCE | No aplica | La historia solo protege lo que se ve en pantalla. |
| PRIVACY | No aplica | La historia solo protege lo que se ve en pantalla. |

**Hallazgos:** parte de P-06.
**Sin verificar:** STORAGE y PLATFORM en iOS: no hay una Mac ni un dispositivo. **Riesgo aceptado por Mau8877 el 2026-11-28.** Se comprueba antes de publicar en iOS (P-06).
