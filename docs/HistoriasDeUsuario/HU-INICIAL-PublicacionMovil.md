# Historia de usuario

| Id | Nombre corto de HU | Prioridad | PHU | Estado |
| --- | --- | --- | --- | --- |
| HU-INICIAL-PUBLICACIONMOVIL | Publicar la app de forma segura | Alta |  | Hecha |

> **Validación:** `plataforma_segura_test.dart` y compilaciones reales: sin clave falla; con una desechable, `apksigner` muestra esa clave; ofuscado no aparecen nombres de clases y sin ofuscar sí (2026-11-28).

**Como:** responsable de publicar la app
**Quiero:** que la versión de publicación solo se firme con mi clave y no exponga sus nombres internos
**Para:** que nadie pueda suplantar una actualización

**Descripción:**
Al compilar la versión de publicación de Android, si no hay una clave propia la compilación se detiene y explica qué falta. Con la clave, sale firmada con ella y, al ofuscarla, sin los nombres de las clases de la app.

---

## Conversación/Reglas

**Reglas de negocio**

- La clave la crea y la guarda cada proyecto; nunca está en el repositorio.
- La guía está en [INFRAESTRUCTURA](../INFRAESTRUCTURA.md#7e-compilar-y-firmar-la-app-android).
- La firma y la distribución en iOS dependen de cada proyecto.

---

## Seguridad

- **Datos sensibles:** la clave de firma y sus contraseñas.
- **Quién puede hacerlo:** quien publica la app.
- **Abuso previsible:** firmar con una clave pública, con la que cualquiera podría publicar una actualización falsa (CA01); facilitar el estudio de la app (CA02).

## Criterios de aceptación

- **CA01:** Dado que se compila la versión de publicación de Android sin una clave propia, la compilación debe detenerse con una explicación, sin firmar con la clave de depuración.
- **CA02:** Dado que se compila la versión de publicación de Android ofuscada, el binario no debe contener los nombres de las clases de la app.

## Desarrollador

Pendiente de asignar.
