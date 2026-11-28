# Unidades de trabajo — HU-INICIAL-Carga-FE

**Historia:** mostrar cada pantalla al instante, con esqueletos mientras carga.
**Fuente HU:** [`HU-INICIAL-Carga`](../../../HistoriasDeUsuario/HU-INICIAL-Carga.md)
**Recurso HTTP / contrato:** todas las pantallas privadas de la web; no cambia la API.

## Antes de implementar cualquier UT

Leer [`.claude/rules/frontend/`](../../../../.claude/rules/frontend/).

## Decisiones de diseño

- Las rutas siguen descargando su código aparte. El hueco se cubre con un
  esqueleto genérico del router, no incluyendo todo en la primera descarga.
- El layout se monta en `_authenticated.tsx`: con un layout por pantalla, el
  esqueleto habría reemplazado también el menú.
- Las tablas ya dibujaban sus esqueletos; no cambian.

## Seguridad

Los guards no cambian: el de sesión y el de administrador corren antes de
mostrar la pantalla. El esqueleto no contiene datos.

## Contrato de datos / recurso HTTP

Sin cambios.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-CARGA-FE-01](./UT-HUI-CARGA-FE-01.md) | Esqueleto de pantalla y layout único | — |

**Cadena:** 01 → [seguridad](../UT-SEGURIDAD/README.md).

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Carga) | Descripción | UTs |
|-------------|-------------|-----|
| CA01 | Pantalla al instante | FE-01 |
| CA02 | Datos en esqueleto | FE-01 |
| CA03 | Menú y cabecera estables | FE-01 |
| CA04 | Pantalla de administrador negada | FE-01, SEG-01 |

## Follow-ups (no se implementan en estas UT)

- Indicar que se está actualizando cuando una tabla conserva la página anterior
  al paginar o filtrar.

## Qué NO incluyen estas UT

La app mobile ni cambios en la API.
