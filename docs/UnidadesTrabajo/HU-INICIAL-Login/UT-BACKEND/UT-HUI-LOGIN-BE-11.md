# UT-HUI-LOGIN-BE-11 — Atributos de la cookie CSRF

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-LOGIN-BE-11` |
| **Nombre** | Atributos de la cookie CSRF |
| **Historia** | HU-INICIAL-Login-BE |
| **Depende de** | — |

## Antes de implementar

[SEGURIDAD_AUTH_BACKEND.md](../../../../.claude/rules/backend/SEGURIDAD_AUTH_BACKEND.md).

## Solicitud de negocio

La cookie no declaraba desde dónde podía viajar.

## Objetivo

`SameSite=Strict` siempre y `Secure` en producción.

## Alcance

Configuración del repositorio de la cookie CSRF. Documentada después de programar, al aplicar las reglas de redacción.

Archivos esperados (crear/tocar):

- `SecurityConfig.java`
- `AuthCsrfCookieTest.java`
- `scripts/produccion/prod-smoke.mjs`

## Seguridad

A01 y A04. Sigue legible por la web, que tiene que enviarla. Comprobación propia, como pide la regla para un cambio en una historia inicial: los pasos de «Validación».

## Fuera de alcance (no tocar)

Las cookies de sesión.

## Resultado esperado

La cookie no viaja desde otro sitio.

## Validación

1. `./mvnw test`: `AuthCsrfCookieTest`, contra un servidor real.
2. `pnpm test:prod`: `Secure` y `SameSite=Strict`.
3. Abuso rechazado: sin el token CSRF, 403 (`MatrizDeAccesoTest`).
