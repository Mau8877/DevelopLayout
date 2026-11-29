# Historia de usuario

| Id | Nombre corto de HU | Prioridad | PHU | Estado |
| --- | --- | --- | --- | --- |
| HU-INICIAL-BITACORA | Consultar la bitácora | Media |  | Hecha |

> **Validación:** `BitacoraControllerTest` y `PurgaDuenoSinSuperusuarioTest`; en el navegador, `e2e/administracion.spec.ts`. Nota agregada el 2026-11-28: cita las pruebas que existen y pasan a esa fecha.

**Como:** administrador
**Quiero:** consultar la bitácora de eventos del sistema con filtros
**Para:** auditar quién hizo qué y detectar actividad sospechosa

**Descripción:**
La bitácora registra eventos de seguridad (login, fallos, bloqueos, cierres de sesión, recuperación de contraseña) y cambios de negocio de cualquier módulo. El administrador la consulta en una tabla paginada, ordenada de lo más reciente a lo más antiguo, filtrando por acción, módulo, resultado, usuario y rango de fechas. Los registros no se pueden editar ni borrar desde la aplicación; una tarea diaria elimina los anteriores al período de retención (12 meses por defecto, configurable). Un usuario sin rol `SUPER_ADMIN` no tiene acceso.

Depende de [HU-INICIAL-Base](HU-INICIAL-Base.md) (tabla y servicio de registro).

---

## Conversación/Reglas

**Reglas de negocio**

- Solo `SUPER_ADMIN`. Solo lectura: no hay endpoints de edición ni borrado.
- Filtros: `filter[accion]`, `filter[modulo]`, `filter[resultado]`, `filter[usuarioCodigo]`, `desde`, `hasta`, más `page`/`pageSize` (máximo 100).
- La retención se configura con `app.bitacora.retention-months` (12 por defecto). La purga corre a diario y se registra en los logs, no en la propia bitácora.
- La consulta nunca devuelve el `id` interno.
- `desde` y `hasta` son instantes ISO-8601 con zona (ej. `2026-11-26T00:00:00-04:00`) y ambos se incluyen. La web envía el día local completo.
- El usuario se identifica por su `codigo` (se puede copiar desde Sesiones de usuarios). Mostrar correos queda para la gestión de usuarios.
- La purga debe funcionar aunque el dueño de la base no sea superusuario (bases administradas).
- Cómo registrar eventos desde otros módulos: [BITACORA_BACKEND](../../.claude/rules/backend/BITACORA_BACKEND.md).

---

## Criterios de aceptación

- **CA01:** Dado un administrador, el sistema debe listar los eventos paginados del más reciente al más antiguo.
- **CA02:** Dado filtros por acción, módulo, resultado, usuario o fechas, el sistema debe devolver solo los eventos que los cumplen.
- **CA03:** Dado un rango con `desde` posterior a `hasta`, el sistema debe responder 400 con error catalogado.
- **CA04:** Dado un usuario sin rol `SUPER_ADMIN`, el sistema debe responder 403.
- **CA05:** Dado cualquier evento, el detalle no debe contener contraseñas, tokens ni datos de pago.
- **CA06:** Dado que existen eventos anteriores al período de retención, la tarea diaria debe eliminarlos y conservar los demás.
- **CA07:** Dado el panel web, el administrador debe poder filtrar y paginar desde la tabla sin recargar la página.

## Seguridad

- **Datos sensibles:** quién hizo cada acción, su dirección IP y su navegador.
- **Quién puede hacerlo:** solo `SUPER_ADMIN`, comprobado en el servidor y en la base de datos (CA04) (OWASP A01, API5).
- **Abuso previsible:** leerla sin permiso (CA04), pedir resultados sin límite (CA01, siempre paginados y con máximo) (API4), enviar filtros mal formados (CA03) y encontrar secretos en el detalle de un evento (CA05) (A09).
- A09/API4: paginación con máximo, filtros validados, sin exponer datos sensibles. Acceso solo para `SUPER_ADMIN`.

## Desarrollador

Pendiente de asignar.
