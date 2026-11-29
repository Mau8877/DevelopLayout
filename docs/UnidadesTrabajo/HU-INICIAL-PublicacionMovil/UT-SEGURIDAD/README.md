# Unidades de trabajo — HU-INICIAL-PublicacionMovil-SEG

**Historia:** verificación de seguridad de firmar con clave propia y ofuscar la versión de publicación.
**Fuente HU:** [`HU-INICIAL-PublicacionMovil`](../../../HistoriasDeUsuario/HU-INICIAL-PublicacionMovil.md)
**Recurso HTTP / contrato:** no cambia la API.

## Antes de implementar cualquier UT

Leer [SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Decisiones de diseño

- Documentada **después** de programar, contra la regla que pide escribir la historia antes. Se redactó al hacer la auditoría y al aplicar las reglas de redacción.

## Seguridad

Es el objeto de la unidad: ver su resultado.

## Contrato de datos / recurso HTTP

Sin cambios.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-PUBLICACIONMOVIL-SEG-01](./UT-HUI-PUBLICACIONMOVIL-SEG-01.md) | Verificación de seguridad | las demás unidades |

**Cadena:** al final.

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-PublicacionMovil) | Descripción | UTs |
|-------------|-------------|-----|
| CA01 | Verificación | SEG-01 |
| CA02 | Verificación | SEG-01 |

## Follow-ups (no se implementan en estas UT)

Los pendientes del [informe](../../../seguridad/AUDITORIA_OWASP.md#pendientes).

## Qué NO incluyen estas UT

Pruebas de penetración de terceros.
