# UT-HUI-ENDURECIMIENTO-SEG-01 — Verificación de seguridad

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-ENDURECIMIENTO-SEG-01` |
| **Nombre** | Verificación de seguridad |
| **Historia** | HU-INICIAL-Endurecimiento-SEG |
| **Depende de** | `UT-HUI-ENDURECIMIENTO-BE-01`, `-BE-02`, `UT-HUI-ENDURECIMIENTO-MOB-01` |

## Antes de implementar

[SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Solicitud de negocio

Que el informe diga «Cumple» solo donde hay evidencia.

## Objetivo

Auditar la plantilla completa, escanearla y corregir lo que falle.

## Alcance

Pruebas transversales, escáneres, correcciones de los hallazgos H-12 a H-20 y
el [informe](../../../seguridad/AUDITORIA_OWASP.md).

Archivos esperados (crear/tocar): `MatrizDeAccesoTest`,
`ControlesDeSeguridadTest`, `ParametrosMalFormadosHttpTest`,
`GlobalExceptionHandler.java`, `SecurityConfig.java`, `nginx.prod.conf`,
`scripts/seguridad/{codigo-seguro,zap}.mjs`, `.gitleaksignore` y el informe.

## Seguridad

Es el objeto de la unidad.

## Fuera de alcance (no tocar)

El doble factor y el despliegue.

## Resultado esperado

La tabla de abajo, sin ningún `No cumple`.

## Validación

1. Los comandos de [Cómo repetir las comprobaciones](../../../seguridad/AUDITORIA_OWASP.md#cómo-repetir-las-comprobaciones).

## Resultado de la verificación

La evidencia de cada fila sobre el sistema completo está en el informe. Aquí se
indica lo que toca esta historia.

| Control | Estado | Evidencia |
| --- | --- | --- |
| A01 | Cumple | `MatrizDeAccesoTest`: 401, 403 por rol y 403 sin CSRF en todas las rutas |
| A02 | Cumple | `pnpm test:prod` (57 comprobaciones), `compose-seguridad.test.mjs`, `setup-env.test.mjs` |
| A03 | Cumple | Huella de Maven alterada: `mvnw` y `mvnw.cmd` fallan. `ci-seguridad.test.mjs`. Trivy y `pnpm audit` sin hallazgos. `pnpm audit:build` (CA09): pasa, y falla al quitar una anotación; lo pendiente en herramientas de compilación es P-11 |
| A04 | Cumple | `AuthCsrfCookieTest` y `pnpm test:prod` (cookie CSRF). `alertas.test.mjs`: STARTTLS por defecto |
| A05 | Cumple | `alertas.test.mjs`: un valor con comillas o saltos de línea no agrega claves. ZAP activo sin fallos |
| A06 | Cumple | Sección de Seguridad de la historia, con sus abusos cubiertos por CA02, CA03 y CA04 |
| A07 | No aplica | La historia no cambia el inicio de sesión. El doble factor es P-01 |
| A08 | Cumple | Huella de Maven e imágenes con versión obligatoria |
| A09 | Cumple | `alerts.test.yml`, `MetricasDeSeguridadTest`, correo de una alerta real y `LoginAttemptServiceTest` (contador sin etiquetas) |
| A10 | Cumple | `ParametrosMalFormadosHttpTest` |
| API1 | No aplica | No agrega rutas ni acceso a objetos |
| API2 | No aplica | No cambia la autenticación |
| API3 | No aplica | No cambia entradas ni salidas |
| API4 | Cumple | Una consulta mal formada ya no genera errores ni alertas de servidor |
| API5 | Cumple | `MatrizDeAccesoTest` |
| API6 | No aplica | No agrega flujos |
| API7 | No aplica | El backend no hace peticiones salientes |
| API8 | Cumple | `ControlesDeSeguridadTest` y `pnpm test:prod` |
| API9 | Cumple | `OpenApiContractTest`: el contrato no cambió |
| API10 | No aplica | No consume APIs de terceros |
| STORAGE | No verificado | Android comprobado en un teléfono: ventana `SECURE`, captura manual bloqueada y `screencap` en negro (`plataforma_segura_test.dart`). Falta iOS: compilar y probar en una Mac |
| CRYPTO | No aplica | No agrega criptografía; la clave de firma no está en el repositorio |
| AUTH | No aplica | No cambia la sesión |
| NETWORK | No aplica | No cambia el tráfico de la app |
| PLATFORM | No verificado | Android comprobado en el teléfono. Falta compilar y probar iOS |
| CODE | Cumple | Sin clave, el release falla; con una desechable, `apksigner` muestra esa clave; ofuscado sin nombres de clases |
| RESILIENCE | No aplica | El análisis de riesgo no lo pide |
| PRIVACY | No aplica | No recoge datos |

**Hallazgos:** H-12 a H-20 del informe, cada uno reproducido, corregido y con su prueba.
**Sin verificar:** STORAGE y PLATFORM en iOS: no hay una Mac ni un dispositivo.
**Riesgo aceptado por Mau8877 el 2026-11-28.** Se comprueba antes de publicar en
iOS (P-06).
