# UT-HUI-BASE-BE-07 — Una consulta mal formada responde 400

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-BASE-BE-07` |
| **Nombre** | Una consulta mal formada responde 400 |
| **Historia** | HU-INICIAL-Base-BE |
| **Depende de** | — |

## Antes de implementar

[EXCEPCIONES_BACKEND.md](../../../../.claude/rules/backend/EXCEPCIONES_BACKEND.md).

## Solicitud de negocio

Una consulta como `?=` daba un 500 que cualquiera podía provocar.

## Objetivo

Responde 400 con `ERR_SYS_01`.

## Alcance

Manejo de la excepción de Tomcat en el manejador global. Documentada después de programar, al aplicar las reglas de redacción.

Archivos esperados (crear/tocar):

- `GlobalExceptionHandler.java`
- `ParametrosMalFormadosHttpTest.java`

## Seguridad

A10 y API4: no genera un `ERROR` ni la alerta de errores del servidor. Comprobación propia, como pide la regla para un cambio en una historia inicial: los pasos de «Validación».

## Fuera de alcance (no tocar)

Otros errores.

## Resultado esperado

Ninguna consulta mal formada da un 500.

## Validación

1. `./mvnw test`: `ParametrosMalFormadosHttpTest`, contra un servidor real, por `GET` y por `POST`.
