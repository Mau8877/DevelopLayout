# Unidades de trabajo — HU-INICIAL-PublicacionMovil-MOB

**Historia:** Firmar con clave propia y ofuscar la versión de publicación.
**Fuente HU:** [`HU-INICIAL-PublicacionMovil`](../../../HistoriasDeUsuario/HU-INICIAL-PublicacionMovil.md)
**Recurso HTTP / contrato:** no cambia la API.

## Antes de implementar cualquier UT

Leer [`.claude/rules/`](../../../../.claude/rules/). Si hay conflicto, ganan las rules.

## Decisiones de diseño

- Documentada **después** de programar, contra la regla que pide escribir la historia antes. Se redactó al hacer la auditoría y al aplicar las reglas de redacción.
- Configuración nativa, sin dependencias nuevas.

## Seguridad

MASVS CODE.

## Contrato de datos / recurso HTTP

Sin cambios en la API.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-PUBLICACIONMOVIL-MOB-01](./UT-HUI-PUBLICACIONMOVIL-MOB-01.md) | Firma propia y versión ofuscada | — |

**Cadena:** las unidades y después la [de seguridad](../UT-SEGURIDAD/README.md).

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-PublicacionMovil) | Descripción | UTs |
|-------------|-------------|-----|
| CA01 | Firma propia | MOB-01 |
| CA02 | Ofuscación | MOB-01 |

## Follow-ups (no se implementan en estas UT)

- Ninguno.

## Qué NO incluyen estas UT

Crear claves reales ni publicar en tiendas.
