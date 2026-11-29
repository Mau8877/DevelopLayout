# Unidades de trabajo — HU-INICIAL-Suministro-BE

**Historia:** Verificar la herramienta descargada y las dependencias de compilación.
**Fuente HU:** [`HU-INICIAL-Suministro`](../../../HistoriasDeUsuario/HU-INICIAL-Suministro.md)
**Recurso HTTP / contrato:** no cambia la API.

## Antes de implementar cualquier UT

Leer [`.claude/rules/`](../../../../.claude/rules/). Si hay conflicto, ganan las rules.

## Decisiones de diseño

- Documentada **después** de programar, contra la regla que pide escribir la historia antes. Se redactó al hacer la auditoría y al aplicar las reglas de redacción.
- Los scripts van en la capa backend: la plantilla no tiene una capa propia para ellos.
- La revisión de dependencias no corre en la integración continua.

## Seguridad

A03. Las herramientas de análisis se usan con versión fija; una excepción se anota hallazgo por hallazgo.

## Contrato de datos / recurso HTTP

Sin cambios en la API.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-SUMINISTRO-BE-01](./UT-HUI-SUMINISTRO-BE-01.md) | Huella de la herramienta de compilación | — |
| [UT-HUI-SUMINISTRO-BE-02](./UT-HUI-SUMINISTRO-BE-02.md) | Revisión de las dependencias de compilación | — |

**Cadena:** las unidades y después la [de seguridad](../UT-SEGURIDAD/README.md).

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Suministro) | Descripción | UTs |
|-------------|-------------|-----|
| CA01 | Huella | BE-01 |
| CA02 | Dependencias | BE-02 |

## Follow-ups (no se implementan en estas UT)

- Actualizar las herramientas de Android con hallazgos (P-11).

## Qué NO incluyen estas UT

Cambiar versiones de Flutter o de las herramientas de Android.
