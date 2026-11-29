# UT-HUI-ALERTAS-BE-01 — Reglas de alerta y contador del tope por cuenta

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-ALERTAS-BE-01` |
| **Nombre** | Reglas de alerta y contador del tope por cuenta |
| **Historia** | HU-INICIAL-Alertas-BE |
| **Depende de** | — |

## Antes de implementar

[LOGGING_BACKEND.md](../../../../.claude/rules/backend/LOGGING_BACKEND.md).

## Solicitud de negocio

Nadie se enteraba de un ataque ni de una caída.

## Objetivo

Las condiciones de alerta, con sus casos de prueba.

## Alcance

Reglas sobre las métricas del backend y un contador sin etiquetas para el tope de intentos por cuenta.

Archivos esperados (crear/tocar):

- `infrastructure/prometheus/alerts.yml`
- `infrastructure/prometheus/alerts.test.yml`
- `LoginAttemptService.java y su prueba`
- `MetricasDeSeguridadTest.java`

## Seguridad

A09. El contador no lleva la cuenta ni la IP.

## Fuera de alcance (no tocar)

El envío del correo.

## Resultado esperado

Cada condición se detecta.

## Validación

1. `promtool test rules alerts.test.yml`.
2. `./mvnw test`: `MetricasDeSeguridadTest` comprueba que los rechazos de los filtros (401, 403 y 429) se cuentan.
