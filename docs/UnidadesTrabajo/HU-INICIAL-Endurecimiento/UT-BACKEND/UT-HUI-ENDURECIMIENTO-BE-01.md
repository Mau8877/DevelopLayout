# UT-HUI-ENDURECIMIENTO-BE-01 — Alertas, descarga verificada y rechazos de configuración

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-ENDURECIMIENTO-BE-01` |
| **Nombre** | Alertas, descarga verificada y rechazos de configuración |
| **Historia** | HU-INICIAL-Endurecimiento-BE |
| **Depende de** | — |

## Antes de implementar

[CI_CD.md](../../../../.claude/rules/CI_CD.md) y
[LOGGING_BACKEND.md](../../../../.claude/rules/backend/LOGGING_BACKEND.md).

## Solicitud de negocio

Nadie se enteraba de un ataque, y algunas configuraciones inseguras pasaban sin aviso.

## Objetivo

Alertas por correo y fallo explícito ante una descarga o configuración insegura.

## Alcance

- Reglas de Prometheus con sus pruebas y Alertmanager en los dos compose.
- Contador del tope de intentos por cuenta.
- Huella SHA-256 de Maven, exigida también en el CI.
- `setup:env:check` rechaza el superusuario; producción exige `APP_VERSION` y
  `ALERT_EMAIL_TO`.

Archivos esperados (crear/tocar): `infrastructure/prometheus/*`,
`infrastructure/alertmanager/iniciar.sh`, `docker-compose*.yml`,
`.env.example`, `.github/workflows/ci.yml`,
`projects/backend/.mvn/wrapper/maven-wrapper.properties`,
`LoginAttemptService.java`, `MetricasDeSeguridadTest.java`,
`scripts/proyecto/setup-env.mjs`, `scripts/produccion/prod-smoke.mjs` y las
pruebas de `scripts/seguridad/`.

## Seguridad

A03 (huella de Maven), A09 (alertas) y A02 (configuración que se rechaza).

## Fuera de alcance (no tocar)

El contrato de la API, la web y mobile.

## Resultado esperado

Un backend caído o un ataque genera un correo.

## Validación

1. `promtool test rules alerts.test.yml`.
2. `pnpm test:scripts` y `./mvnw test`.
3. `pnpm test:prod`: reglas cargadas y Alertmanager activo.
4. Una alerta real con Prometheus, Alertmanager y Mailpit desechables.
5. Acceso denegado: `MatrizDeAccesoTest`.
