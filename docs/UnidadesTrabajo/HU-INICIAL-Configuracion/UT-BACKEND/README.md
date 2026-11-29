# Unidades de trabajo — HU-INICIAL-Configuracion-BE

**Historia:** Rechazar el superusuario y una producción incompleta.
**Fuente HU:** [`HU-INICIAL-Configuracion`](../../../HistoriasDeUsuario/HU-INICIAL-Configuracion.md)
**Recurso HTTP / contrato:** no cambia la API.

## Antes de implementar cualquier UT

Leer [`.claude/rules/`](../../../../.claude/rules/). Si hay conflicto, ganan las rules.

## Decisiones de diseño

- Documentada **después** de programar, contra la regla que pide escribir la historia antes. Se redactó al hacer la auditoría y al aplicar las reglas de redacción.
- Los scripts y los compose van en la capa backend: la plantilla no tiene una capa propia para ellos.

## Seguridad

A01 y A02.

## Contrato de datos / recurso HTTP

Sin cambios en la API.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-CONFIGURACION-BE-01](./UT-HUI-CONFIGURACION-BE-01.md) | La comprobación del entorno rechaza el superusuario | — |
| [UT-HUI-CONFIGURACION-BE-02](./UT-HUI-CONFIGURACION-BE-02.md) | Producción exige versión y destino de alertas | — |

**Cadena:** las unidades y después la [de seguridad](../UT-SEGURIDAD/README.md).

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Configuracion) | Descripción | UTs |
|-------------|-------------|-----|
| CA01 | Superusuario | BE-01 |
| CA02 | Variables obligatorias | BE-02 |

## Follow-ups (no se implementan en estas UT)

- Ninguno.

## Qué NO incluyen estas UT

Despliegue.
