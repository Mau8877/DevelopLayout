# Unidades de trabajo — HU-INICIAL-Carga-SEG

**Historia:** verificación de seguridad de la carga de pantallas.
**Fuente HU:** [`HU-INICIAL-Carga`](../../../HistoriasDeUsuario/HU-INICIAL-Carga.md)
**Recurso HTTP / contrato:** pantallas privadas de la web; no cambia la API.

## Antes de implementar cualquier UT

Leer [SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md) y
[UNIDADES_DE_TRABAJO.md](../../../../.claude/rules/UNIDADES_DE_TRABAJO.md#toda-hu-termina-con-una-ut-de-seguridad).

## Seguridad

Es el objeto de la unidad: ver su resultado.

## Contrato de datos / recurso HTTP

Sin cambios.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-CARGA-SEG-01](./UT-HUI-CARGA-SEG-01.md) | Verificación de seguridad | las unidades de frontend |

**Cadena:** al final.

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Carga) | Descripción | UTs |
|-------------|-------------|-----|
| CA04 | Pantalla de administrador negada | SEG-01 |

## Follow-ups (no se implementan en estas UT)

Ninguno.

## Qué NO incluyen estas UT

El backend y la app mobile: la historia no los toca.
