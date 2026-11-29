# Unidades de trabajo — HU-INICIAL-Bitacora-BE

**Historia:** Consultar la bitácora y purgar por retención.
**Fuente HU:** [`HU-INICIAL-Bitacora.md`](../../../HistoriasDeUsuario/HU-INICIAL-Bitacora.md)
**Recurso HTTP / contrato:** `GET /api/v1/bitacora`.

> **Nombres que cambiaron.** El texto conserva los de cuando se escribió. A la
> derecha, lo que corresponde hoy:
>
> - `/api/v1/bitacora` → `/api/v1/audit-log`

## Antes de implementar cualquier UT

Leer las rules de [`backend/`](../../../../.claude/rules/backend/) y [`SEGURIDAD_OWASP.md`](../../../../.claude/rules/SEGURIDAD_OWASP.md). Estas fichas **no** sustituyen esas reglas: si hay conflicto, ganan las rules del proyecto.

## Decisiones de diseño

- Schema: `authentication` — existente — solo agrega una política RLS.
- La purga usa una función `SECURITY DEFINER`, así `app_runtime` nunca tiene `DELETE`.
- Con `FORCE ROW LEVEL SECURITY`, un dueño sin superusuario necesita además una política `SELECT` durante la purga; sin ella borra 0 filas sin avisar. La política es solo para el dueño (`TO CURRENT_USER`).
- La consulta usa Criteria en una clase propia, no `JpaSpecificationExecutor`, que en Spring Data JPA 4.2 incluye `delete` y `update`.
- `RlsContext.usarAdmin()` ya existe (lo crea HU-INICIAL-SesionesAdmin, que va antes).
- Instancia única: la tarea programada no usa bloqueo distribuido.

## Seguridad

- Solo `SUPER_ADMIN`, con `@PreAuthorize` y una política de lectura en la base.
- Siempre paginada, con máximo 100; los filtros se validan.
- La purga no le da a la aplicación permiso de borrado.

## Contrato de datos / recurso HTTP

| Método | Ruta | Respuesta |
| --- | --- | --- |
| `GET` | `/api/v1/audit-log` | Lista paginada de eventos |

Rutas actuales; la línea «Recurso» de arriba es la de cuando se escribió la unidad, antes de [HU-INICIAL-Convenciones](../../../HistoriasDeUsuario/HU-INICIAL-Convenciones.md).

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-BITACORA-BE-01](./UT-HUI-BITACORA-BE-01.md) | Consulta de la bitácora (service y endpoint) | Base: BitacoraRepository y BitacoraService (HU-INICIAL-Base) |
| [UT-HUI-BITACORA-BE-02](./UT-HUI-BITACORA-BE-02.md) | Purga diaria por retención | UT-HUI-BITACORA-BE-01 |
| [UT-HUI-BITACORA-BE-03](./UT-HUI-BITACORA-BE-03.md) | Tests de consulta de bitácora | UT-HUI-BITACORA-BE-02 |

**Cadena:** 01 → 02 → 03

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Bitacora) | Descripción | UTs |
|---|---|---|
| CA01 | Listado | 01, 03 |
| CA02 | Filtros | 01, 03 |
| CA03 | Rango inválido | 01, 03 |
| CA04 | 403 | 01, 03 |
| CA05 | Sin secretos | 03 |
| CA06 | Retención | 02 |

## Follow-ups (no se implementan en estas UT)

- Exportar la bitácora a CSV.
- Alertas en Grafana sobre eventos de fallo.

## Qué NO incluyen estas UT

- Escritura de eventos (Base) y mobile.
