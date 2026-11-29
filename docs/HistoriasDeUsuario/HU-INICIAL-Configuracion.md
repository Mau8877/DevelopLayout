# Historia de usuario

| Id | Nombre corto de HU | Prioridad | PHU | Estado |
| --- | --- | --- | --- | --- |
| HU-INICIAL-CONFIGURACION | Rechazar configuraciones inseguras | Alta |  | Hecha |

> **Validación:** `setup-env.test.mjs`, `compose-seguridad.test.mjs`, `alertas.test.mjs` y `pnpm test:prod`.

**Como:** responsable de un proyecto creado con la plantilla
**Quiero:** que una configuración insegura falle con una explicación
**Para:** no trabajar ni desplegar sin las protecciones

**Descripción:**
La comprobación del entorno rechaza una aplicación que se conecte a la base con un usuario que se salta el aislamiento por filas. La configuración de producción no arranca si faltan la versión de lo que se construye o a quién avisar.

---

## Conversación/Reglas

**Reglas de negocio**

- Las variables de producción están en [INFRAESTRUCTURA](../INFRAESTRUCTURA.md).

---

## Seguridad

- **Datos sensibles:** los nombres de usuario de la base; nunca se muestran contraseñas.
- **Quién puede hacerlo:** quien configura el entorno.
- **Abuso previsible:** conectarse con un usuario que se salta el aislamiento (CA01) y desplegar sin poder volver atrás o sin quien reciba las alertas (CA02).

## Criterios de aceptación

- **CA01:** Dado que la configuración del backend usa el superusuario o el dueño de la base, la comprobación del entorno debe fallar y explicarlo sin mostrar valores secretos.
- **CA02:** Dado que falta la versión de lo que se construye o el destino de las alertas, la configuración de producción debe fallar.

## Desarrollador

Pendiente de asignar.
