# Historia de usuario

| Id | Nombre corto de HU | Prioridad | PHU | Estado |
| --- | --- | --- | --- | --- |
| HU-INICIAL-PANTALLAPROTEGIDA | Proteger las pantallas de la app | Media |  | Hecha |

> **Validación:** `plataforma_segura_test.dart` y, en un teléfono Android 16 con la versión de publicación, ventana `SECURE`, captura bloqueada y captura por `adb` en negro (2026-11-28). **La parte de iOS de CA01 no se comprobó** (no hay una Mac); Mau8877 aceptó ese riesgo el 2026-11-28.

**Como:** persona que usa la app
**Quiero:** que sus pantallas no se puedan capturar ni queden guardadas por el sistema
**Para:** que mis contraseñas y sesiones no terminen en una imagen

**Descripción:**
En la versión de publicación, Android no permite capturar ni grabar las pantallas de la app. En iOS se busca tapar la pantalla antes de que el sistema la guarde para el selector de apps (**sin comprobar: ese código nunca se compiló**); una captura hecha por la propia persona no se puede impedir. En depuración las capturas se permiten.

---

## Conversación/Reglas

**Reglas de negocio**

- La protección cubre toda la app, no pantalla por pantalla.

---

## Seguridad

- **Datos sensibles:** contraseñas que se escriben y datos de sesiones en pantalla.
- **Quién puede hacerlo:** no es una función que se active: vale para quien use la app.
- **Abuso previsible:** que otra aplicación o la vista de apps recientes guarde el contenido (CA01).

## Criterios de aceptación

- **CA01:** Dado que la app no es de depuración, Android no debe permitir capturar ni grabar sus pantallas, e iOS no debe guardar su contenido en el selector de apps.

## Desarrollador

Pendiente de asignar.
