# Unidades de trabajo — HU-INICIAL-Endurecimiento-BE

**Historia:** alertas, descarga verificada y configuraciones inseguras rechazadas.
**Fuente HU:** [`HU-INICIAL-Endurecimiento`](../../../HistoriasDeUsuario/HU-INICIAL-Endurecimiento.md)
**Recurso HTTP / contrato:** no cambia la API.

## Antes de implementar cualquier UT

Leer [`.claude/rules/`](../../../../.claude/rules/), en especial
[CI_CD.md](../../../../.claude/rules/CI_CD.md).

## Decisiones de diseño

- Las alertas salen de las métricas que el backend ya publica. Solo se agrega un
  contador para el tope de intentos por cuenta, sin etiquetas.
- Alertmanager no admite variables de entorno: un script arma su configuración.
- La unidad de backend incluye la infraestructura y los scripts: la plantilla no
  tiene una capa de unidades para ellos.

## Seguridad

Ninguna alerta ni métrica lleva datos personales. La contraseña SMTP no queda en
la configuración generada.

## Contrato de datos / recurso HTTP

Sin cambios. `/prometheus` gana la métrica `auth_login_account_limit_total` y
sigue sin publicarse por el proxy.

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-ENDURECIMIENTO-BE-01](./UT-HUI-ENDURECIMIENTO-BE-01.md) | Alertas, descarga verificada y rechazos de configuración | — |
| [UT-HUI-ENDURECIMIENTO-BE-02](./UT-HUI-ENDURECIMIENTO-BE-02.md) | Análisis de las dependencias de compilación | — |

**Cadena:** 01, 02 → [seguridad](../UT-SEGURIDAD/README.md).

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Endurecimiento) | Descripción | UTs |
|-------------|-------------|-----|
| CA01 | Alerta por correo | BE-01 |
| CA02 | Configuración de alertas segura | BE-01 |
| CA03 | Huella de Maven | BE-01 |
| CA06 | Backend con superusuario | BE-01 |
| CA07 | Producción sin versión o sin destino | BE-01 |
| CA09 | Dependencias de compilación | BE-02 |

## Follow-ups (no se implementan en estas UT)

- Vigilancia externa al servidor, cuando se decida el despliegue.

## Qué NO incluyen estas UT

Doble factor, paneles de Grafana ni despliegue.
