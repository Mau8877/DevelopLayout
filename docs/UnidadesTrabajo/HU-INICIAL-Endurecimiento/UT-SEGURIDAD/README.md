# Unidades de trabajo — HU-INICIAL-Endurecimiento-SEG

**Historia:** auditoría completa de la plantilla frente a OWASP.
**Fuente HU:** [`HU-INICIAL-Endurecimiento`](../../../HistoriasDeUsuario/HU-INICIAL-Endurecimiento.md)
**Recurso HTTP / contrato:** todo `/api/v1/**`; no cambia el contrato.

## Antes de implementar cualquier UT

Leer [SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Seguridad

Es el objeto de la unidad.

## Contrato de datos / recurso HTTP

Sin cambios de rutas ni de campos. Una consulta mal formada responde 400 con
`ERR_SYS_01`.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-ENDURECIMIENTO-SEG-01](./UT-HUI-ENDURECIMIENTO-SEG-01.md) | Verificación de seguridad | las unidades de backend y mobile |

**Cadena:** al final.

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Endurecimiento) | Descripción | UTs |
|-------------|-------------|-----|
| CA01 a CA09 | Verificación de todos | SEG-01 |

## Follow-ups (no se implementan en estas UT)

Los pendientes del [informe](../../../seguridad/AUDITORIA_OWASP.md#pendientes).

## Qué NO incluyen estas UT

Pruebas de penetración de terceros ni validación en un servidor o dispositivo.
