# UT-HUI-ALERTAS-BE-02 — Envío de las alertas por correo

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-ALERTAS-BE-02` |
| **Nombre** | Envío de las alertas por correo |
| **Historia** | HU-INICIAL-Alertas-BE |
| **Depende de** | UT-HUI-ALERTAS-BE-01 |

## Antes de implementar

[SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Solicitud de negocio

Una alerta que nadie recibe no sirve.

## Objetivo

Cada alerta llega por correo, con una configuración que no se puede inyectar.

## Alcance

Alertmanager en los dos compose y el script que arma su configuración.

Archivos esperados (crear/tocar):

- `infrastructure/alertmanager/iniciar.sh`
- `infrastructure/prometheus/prometheus.yml`
- `docker-compose.yml y docker-compose.prod.yml`
- `scripts/seguridad/alertas.test.mjs`
- `scripts/produccion/prod-smoke.mjs`

## Seguridad

A02 y A05. Los valores se escapan; la contraseña va a un archivo en memoria.

## Fuera de alcance (no tocar)

Las reglas.

## Resultado esperado

Una caída genera un correo.

## Validación

1. `pnpm test:scripts`.
2. `pnpm test:prod`: reglas cargadas y Alertmanager activo.
3. Una alerta real con servicios desechables.
4. Abuso rechazado: un destino con comillas y saltos de línea no agrega opciones.
