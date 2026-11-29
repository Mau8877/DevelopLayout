# Historia de usuario

| Id | Nombre corto de HU | Prioridad | PHU | Estado |
| --- | --- | --- | --- | --- |
| HU-INICIAL-ENDURECIMIENTO | Alertas y publicación segura | Alta |  | Hecha |

> **Validación:** pruebas automáticas, el correo de una alerta real, una compilación de Android firmada y ofuscada, y el bloqueo de capturas en un teléfono Android 16. **La parte de iOS de CA05 no se comprobó** (no hay una Mac); Mau8877 aceptó ese riesgo el 2026-11-28.

**Como:** responsable de un proyecto creado con la plantilla
**Quiero:** enterarme de los ataques y las caídas, y que lo que publico no use claves ni herramientas inseguras
**Para:** reaccionar a tiempo y entregar un producto que no se pueda suplantar

**Descripción:**
El sistema avisa por correo cuando el backend deja de responder, cuando se acumulan errores o rechazos, o cuando una cuenta es atacada desde muchas direcciones. La compilación se detiene si una herramienta descargada no es la esperada, y la app Android no se puede publicar firmada con una clave de prueba. Las comprobaciones de entorno y de producción rechazan las configuraciones inseguras.

---

## Conversación/Reglas

**Reglas de negocio**

- Las alertas, sus umbrales y sus límites están en [INFRAESTRUCTURA](../INFRAESTRUCTURA.md#alertmanager-y-las-reglas-de-alerta).
- Una alerta no lleva datos personales.
- La clave de firma la crea y la guarda cada proyecto; nunca está en el repositorio.
- El doble factor no entra en esta historia.

---

## Seguridad

- **Datos sensibles:** la contraseña SMTP y la clave de firma de Android.
- **Quién puede hacerlo:** quien configura el despliegue y quien publica la app.
- **Abuso previsible:** inyectar configuración por una variable de entorno (CA02), suplantar una actualización firmada con una clave pública (CA04) y entregar un Maven alterado (CA03).

## Criterios de aceptación

- **CA01:** Dado que ocurre una condición de alerta (backend sin responder, errores del servidor, o acumulación de 401, 403, 429 o del tope de intentos por cuenta), el sistema debe enviar un correo al destino configurado.
- **CA02:** Dado que se configura el envío de alertas, el sistema debe exigir el destino, no dejar la contraseña SMTP en la configuración ni en los logs, y no permitir que un valor agregue opciones nuevas.
- **CA03:** Dado que la distribución de Maven descargada no coincide con la huella fijada, la compilación y el CI deben fallar.
- **CA04:** Dado que se compila el release de Android sin una clave propia, la compilación debe detenerse con una explicación, sin firmar con la clave de debug.
- **CA05:** Dado que la app no es de depuración, Android no debe permitir capturar ni grabar sus pantallas, e iOS no debe guardar su contenido en el selector de apps.
- **CA06:** Dado que el `.env` del backend usa el superusuario o el dueño de la base, la comprobación de entorno debe fallar.
- **CA07:** Dado que falta la versión de las imágenes o el destino de las alertas, el compose de producción debe fallar.
- **CA08:** Dado que se compila el release ofuscado, el binario no debe contener los nombres de las clases de la app.
- **CA09:** Dado que se revisan las dependencias de compilación y aparece una vulnerabilidad alta o crítica en lo que se entrega, en una herramienta que se ejecuta o una no anotada en Android, la revisión debe fallar; también si el análisis no detecta su caso de control.

## Desarrollador

Pendiente de asignar.
