# Historia de usuario

| Id | Nombre corto de HU | Prioridad | PHU | Estado |
| --- | --- | --- | --- | --- |
| HU-INICIAL-CARGA | Carga de pantallas | Media |  | Hecha |

> **Validación:** `e2e/carga.spec.ts` y `e2e/administracion.spec.ts`, en Chromium.

**Como:** persona que usa el panel web
**Quiero:** ver la pantalla que elegí en cuanto la elijo, con los datos marcados como cargando
**Para:** saber que la aplicación respondió y no confundirme

**Descripción:**
Al elegir una opción del menú, el panel cambia de inmediato a esa pantalla. Mientras llega la pantalla se ve un esqueleto bajo el título nuevo; cuando aparece, los datos que todavía no llegaron se muestran como esqueletos. Si algo falla, se ve el error con la opción de reintentar.

---

## Conversación/Reglas

**Reglas de negocio**

- Nunca queda la pantalla anterior ni una página en blanco mientras algo carga.
- Mientras los datos no llegan no se muestra «sin resultados».
- El detalle técnico está en [Carga](../../.claude/rules/frontend/RUTAS_NAVEGACION_FRONTEND.md#carga-la-pantalla-aparece-al-instante-obligatorio).
- La app mobile no entra en esta historia.

---

## Seguridad

- **Datos sensibles:** ninguno nuevo; los esqueletos no muestran datos.
- **Quién puede hacerlo:** cualquier persona con sesión. Las pantallas de administrador siguen reservadas a `SUPER_ADMIN` y cada endpoint lo autoriza el backend.
- **Abuso previsible:** ver el título o la forma de una pantalla sin permiso. El guard de administrador corre antes de mostrar nada (CA04).

## Criterios de aceptación

- **CA01:** Dado que elijo una pantalla cuyo código todavía no llegó, el sistema debe mostrar enseguida su título y un esqueleto de carga, sin dejar la pantalla anterior.
- **CA02:** Dado que la pantalla ya apareció y sus datos no llegaron, el sistema debe mostrar sus controles y encabezados, con esqueletos donde irán los datos, y quitarlos cuando llegan.
- **CA03:** Dado que cambio entre pantallas con sesión, el sistema debe conservar el menú y la cabecera sin volver a montarlos.
- **CA04:** Dado que no soy `SUPER_ADMIN` y escribo la dirección de una pantalla de administrador, el sistema debe llevarme al panel sin mostrarla.

## Desarrollador

Pendiente de asignar.
