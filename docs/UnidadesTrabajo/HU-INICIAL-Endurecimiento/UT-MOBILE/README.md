# Unidades de trabajo — HU-INICIAL-Endurecimiento-MOB

**Historia:** firma propia del release y pantallas que no se capturan.
**Fuente HU:** [`HU-INICIAL-Endurecimiento`](../../../HistoriasDeUsuario/HU-INICIAL-Endurecimiento.md)
**Recurso HTTP / contrato:** no cambia la API.

## Antes de implementar cualquier UT

Leer [`.claude/rules/mobile/`](../../../../.claude/rules/mobile/).

## Decisiones de diseño

- Android bloquea las capturas en toda la app fuera de depuración, no pantalla
  por pantalla: no depende de acordarse en cada pantalla nueva.
- Sin dependencias nuevas: es configuración nativa.

## Seguridad

MASVS STORAGE, PLATFORM y CODE.

## Contrato de datos / recurso HTTP

Sin cambios.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-ENDURECIMIENTO-MOB-01](./UT-HUI-ENDURECIMIENTO-MOB-01.md) | Firma de release, capturas y ofuscación | — |

**Cadena:** 01 → [seguridad](../UT-SEGURIDAD/README.md).

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Endurecimiento) | Descripción | UTs |
|-------------|-------------|-----|
| CA04 | Firma propia | MOB-01 |
| CA05 | Capturas | MOB-01 |
| CA08 | Ofuscación | MOB-01 |

## Follow-ups (no se implementan en estas UT)

- Comprobar CA05 en un dispositivo Android y compilar iOS en una Mac.

## Qué NO incluyen estas UT

Crear claves reales, publicar en tiendas ni *certificate pinning*.
