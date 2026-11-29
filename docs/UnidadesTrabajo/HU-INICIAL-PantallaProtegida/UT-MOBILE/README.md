# Unidades de trabajo — HU-INICIAL-PantallaProtegida-MOB

**Historia:** Impedir que se capturen o se guarden las pantallas.
**Fuente HU:** [`HU-INICIAL-PantallaProtegida`](../../../HistoriasDeUsuario/HU-INICIAL-PantallaProtegida.md)
**Recurso HTTP / contrato:** no cambia la API.

## Antes de implementar cualquier UT

Leer [`.claude/rules/`](../../../../.claude/rules/). Si hay conflicto, ganan las rules.

## Decisiones de diseño

- Documentada **después** de programar, contra la regla que pide escribir la historia antes. Se redactó al hacer la auditoría y al aplicar las reglas de redacción.
- Toda la app y no cada pantalla: así no depende de recordarlo en una pantalla nueva.

## Seguridad

MASVS STORAGE y PLATFORM.

## Contrato de datos / recurso HTTP

Sin cambios en la API.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-PANTALLAPROTEGIDA-MOB-01](./UT-HUI-PANTALLAPROTEGIDA-MOB-01.md) | Bloqueo de capturas y vista de apps recientes | — |

**Cadena:** las unidades y después la [de seguridad](../UT-SEGURIDAD/README.md).

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-PantallaProtegida) | Descripción | UTs |
|-------------|-------------|-----|
| CA01 | Pantallas protegidas | MOB-01 |

## Follow-ups (no se implementan en estas UT)

- Compilar y comprobar iOS en una Mac (P-06).

## Qué NO incluyen estas UT

*Certificate pinning* ni detección de dispositivos modificados.
