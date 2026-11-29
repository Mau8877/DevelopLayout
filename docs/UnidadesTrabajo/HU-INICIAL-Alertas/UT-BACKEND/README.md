# Unidades de trabajo — HU-INICIAL-Alertas-BE

**Historia:** Avisar por correo de caídas y ataques.
**Fuente HU:** [`HU-INICIAL-Alertas`](../../../HistoriasDeUsuario/HU-INICIAL-Alertas.md)
**Recurso HTTP / contrato:** no cambia la API.

## Antes de implementar cualquier UT

Leer [`.claude/rules/`](../../../../.claude/rules/). Si hay conflicto, ganan las rules.

## Decisiones de diseño

- Documentada **después** de programar, contra la regla que pide escribir la historia antes. Se redactó al hacer la auditoría y al aplicar las reglas de redacción.
- La infraestructura va en la capa backend: la plantilla no tiene una capa propia para ella.
- Alertmanager no admite variables de entorno: un script arma su configuración.

## Seguridad

A09. Ninguna alerta ni métrica lleva datos personales.

## Contrato de datos / recurso HTTP

Sin cambios en la API. Las métricas internas ganan el contador `auth_login_account_limit_total`; no se publican por el proxy.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-ALERTAS-BE-01](./UT-HUI-ALERTAS-BE-01.md) | Reglas de alerta y contador del tope por cuenta | — |
| [UT-HUI-ALERTAS-BE-02](./UT-HUI-ALERTAS-BE-02.md) | Envío de las alertas por correo | UT-HUI-ALERTAS-BE-01 |

**Cadena:** las unidades y después la [de seguridad](../UT-SEGURIDAD/README.md).

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Alertas) | Descripción | UTs |
|-------------|-------------|-----|
| CA01 | Detección de cada condición | BE-01 |
| CA01 | Envío | BE-02 |
| CA02 | Configuración segura | BE-02 |

## Follow-ups (no se implementan en estas UT)

- Vigilancia externa al servidor, cuando se decida el despliegue.

## Qué NO incluyen estas UT

Paneles de Grafana ni despliegue.
