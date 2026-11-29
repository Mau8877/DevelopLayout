# Historia de usuario

| Id | Nombre corto de HU | Prioridad | PHU | Estado |
| --- | --- | --- | --- | --- |
| HU-INICIAL-ALERTAS | Recibir alertas | Alta |  | Hecha |

> **Validación:** las reglas con sus casos (`alerts.test.yml`), `alertas.test.mjs`, `MetricasDeSeguridadTest`, `pnpm test:prod` y el correo de una alerta real en un entorno desechable (2026-11-28).

**Como:** responsable de operar el sistema
**Quiero:** que me llegue un correo cuando el sistema se cae o parece estar siendo atacado
**Para:** reaccionar a tiempo

**Descripción:**
El sistema vigila sus errores y rechazos. Cuando se cumple una condición de alerta envía un correo al destino configurado, y otro cuando se resuelve. Si el envío no está bien configurado, el servicio de alertas no arranca y lo explica.

---

## Conversación/Reglas

**Reglas de negocio**

- Las condiciones, sus umbrales y sus límites están en [INFRAESTRUCTURA](../INFRAESTRUCTURA.md#alertmanager-y-las-reglas-de-alerta).
- Una alerta no lleva datos personales.

---

## Seguridad

- **Datos sensibles:** la contraseña del servidor de correo.
- **Quién puede hacerlo:** quien configura el despliegue.
- **Abuso previsible:** que un valor de configuración agregue opciones al envío o que la contraseña quede en un registro (CA02); que un ataque o una caída pasen sin aviso (CA01).

## Criterios de aceptación

- **CA01:** Dado que ocurre una condición de alerta (el sistema sin responder, errores del servidor, o acumulación de rechazos por falta de sesión, de permiso, por límite o por el tope de intentos de una cuenta), el sistema debe enviar un correo al destino configurado.
- **CA02:** Dado que se configura el envío de alertas, el sistema debe exigir el destino, no dejar la contraseña del correo en la configuración ni en los registros, y no permitir que un valor agregue opciones nuevas.

## Desarrollador

Pendiente de asignar.
