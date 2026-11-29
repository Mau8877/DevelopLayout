# Módulos y sus historias

Cada módulo de código (`features/{módulo}/`) figura aquí con las historias que lo
construyen. **Un módulo nuevo se agrega en el mismo cambio que crea su carpeta**,
con una historia que ya tenga su unidad de seguridad:
`scripts/documentacion/cobertura.test.mjs` falla si falta una fila, si la
historia no existe o sigue «Pendiente», o si no tiene su unidad de seguridad.

Cuando una historia nueva cambia un módulo que ya está, se suma a su fila.

| Capa | Módulo | Historias |
| --- | --- | --- |
| backend | `auth` | [HU-INICIAL-Base](HistoriasDeUsuario/HU-INICIAL-Base.md), [HU-INICIAL-Login](HistoriasDeUsuario/HU-INICIAL-Login.md), [HU-INICIAL-Refresh](HistoriasDeUsuario/HU-INICIAL-Refresh.md), [HU-INICIAL-Logout](HistoriasDeUsuario/HU-INICIAL-Logout.md), [HU-INICIAL-OlvidePassword](HistoriasDeUsuario/HU-INICIAL-OlvidePassword.md), [HU-INICIAL-CambiarPassword](HistoriasDeUsuario/HU-INICIAL-CambiarPassword.md), [HU-INICIAL-Sesiones](HistoriasDeUsuario/HU-INICIAL-Sesiones.md), [HU-INICIAL-SesionesAdmin](HistoriasDeUsuario/HU-INICIAL-SesionesAdmin.md), [HU-INICIAL-Usuarios](HistoriasDeUsuario/HU-INICIAL-Usuarios.md) |
| backend | `bitacora` | [HU-INICIAL-Bitacora](HistoriasDeUsuario/HU-INICIAL-Bitacora.md) |
| backend | `usuarios` | [HU-INICIAL-Base](HistoriasDeUsuario/HU-INICIAL-Base.md), [HU-INICIAL-Usuarios](HistoriasDeUsuario/HU-INICIAL-Usuarios.md), [HU-INICIAL-Roles](HistoriasDeUsuario/HU-INICIAL-Roles.md) |
| web | `auth` | [HU-INICIAL-Login](HistoriasDeUsuario/HU-INICIAL-Login.md), [HU-INICIAL-Refresh](HistoriasDeUsuario/HU-INICIAL-Refresh.md), [HU-INICIAL-Logout](HistoriasDeUsuario/HU-INICIAL-Logout.md), [HU-INICIAL-OlvidePassword](HistoriasDeUsuario/HU-INICIAL-OlvidePassword.md), [HU-INICIAL-CambiarPassword](HistoriasDeUsuario/HU-INICIAL-CambiarPassword.md), [HU-INICIAL-Sesiones](HistoriasDeUsuario/HU-INICIAL-Sesiones.md), [HU-INICIAL-SesionesAdmin](HistoriasDeUsuario/HU-INICIAL-SesionesAdmin.md), [HU-INICIAL-Usuarios](HistoriasDeUsuario/HU-INICIAL-Usuarios.md) |
| web | `bitacora` | [HU-INICIAL-Bitacora](HistoriasDeUsuario/HU-INICIAL-Bitacora.md) |
| web | `home` | — andamiaje sin función |
| web | `usuarios` | [HU-INICIAL-Usuarios](HistoriasDeUsuario/HU-INICIAL-Usuarios.md), [HU-INICIAL-Roles](HistoriasDeUsuario/HU-INICIAL-Roles.md) |
| mobile | `auth` | [HU-INICIAL-Login](HistoriasDeUsuario/HU-INICIAL-Login.md), [HU-INICIAL-Refresh](HistoriasDeUsuario/HU-INICIAL-Refresh.md), [HU-INICIAL-Logout](HistoriasDeUsuario/HU-INICIAL-Logout.md), [HU-INICIAL-OlvidePassword](HistoriasDeUsuario/HU-INICIAL-OlvidePassword.md), [HU-INICIAL-CambiarPassword](HistoriasDeUsuario/HU-INICIAL-CambiarPassword.md), [HU-INICIAL-Sesiones](HistoriasDeUsuario/HU-INICIAL-Sesiones.md) |
| mobile | `health` | — diagnóstico de conexión |
