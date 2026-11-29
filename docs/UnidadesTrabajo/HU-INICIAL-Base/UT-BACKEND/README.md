# Unidades de trabajo — HU-INICIAL-Base-BE

**Historia:** Tablas de usuarios y roles, rol de runtime con RLS y administrador inicial.
**Fuente HU:** [`HU-INICIAL-Base.md`](../../../HistoriasDeUsuario/HU-INICIAL-Base.md)
**Recurso HTTP / contrato:** Sin endpoints; esquema de base de datos y arranque.

## Antes de implementar cualquier UT

Leer las rules de [`backend/`](../../../../.claude/rules/backend/) y [`SEGURIDAD_OWASP.md`](../../../../.claude/rules/SEGURIDAD_OWASP.md). Estas fichas **no** sustituyen esas reglas: si hay conflicto, ganan las rules del proyecto.

## Decisiones de diseño

- Schema: `authentication` — nuevo — dominio de identidad, acceso y trazabilidad; siempre existe en toda plantilla (ver [SCHEMAS_BD_BACKEND.md](../../../../.claude/rules/backend/SCHEMAS_BD_BACKEND.md)). `bitacora` vive aquí por ahora aunque registre eventos de todos los módulos.
- El administrador inicial se crea con la conexión dueña del esquema: en el arranque no hay usuario autenticado y RLS está forzado. Es la única escritura fuera de `app_runtime` y queda documentada como excepción.
- El correo se resuelve en las políticas de RLS con `app.login_email`, que fija el flujo de login/recuperación y expone una sola fila; así `usuario` no necesita `RLS-OPT-OUT` aunque el login ocurra antes de conocer al usuario.
- Tablas en singular y en español (`usuario`, `rol`, `usuario_rol`, `sesion`, `bitacora`); schemas en inglés. Las FK entre schemas se hacen por `codigo` (UUID), nunca por `id`; dentro de `authentication` las FK usan `id` (`usuario_id`, `rol_id`). Ver [PERSISTENCIA_BD_BACKEND.md](../../../../.claude/rules/backend/PERSISTENCIA_BD_BACKEND.md).
- `sesion` guarda `usuario_id` y `usuario_codigo` (este último solo para que RLS compare con `app.current_user` sin subconsulta); la FK compuesta `(usuario_id, usuario_codigo)` hacia `usuario` garantiza que coincidan.

## Seguridad

- Sin endpoints. La aplicación corre como `app_runtime`, sin superusuario y con RLS forzado.
- El administrador inicial sale del entorno; su contraseña no se registra.
- La bitácora es de solo inserción para la aplicación.

## Contrato de datos / recurso HTTP

Sin contrato HTTP. El esquema `authentication` está en [BASE_DE_DATOS.mermaid](../../../BASE_DE_DATOS.mermaid).

## Orden de ejecución

| Código | Nombre | Depende de |
|--------|--------|------------|
| [UT-HUI-BASE-BE-01](./UT-HUI-BASE-BE-01.md) | Migración de tablas de autenticación, sesiones y bitácora con RLS | — |
| [UT-HUI-BASE-BE-02](./UT-HUI-BASE-BE-02.md) | Rol de base de datos app_runtime y configuración del datasource | UT-HUI-BASE-BE-01 |
| [UT-HUI-BASE-BE-03](./UT-HUI-BASE-BE-03.md) | Models, enums y repositorios de usuarios y roles | UT-HUI-BASE-BE-01 |
| [UT-HUI-BASE-BE-04](./UT-HUI-BASE-BE-04.md) | Administrador inicial en el primer arranque | UT-HUI-BASE-BE-03 |
| [UT-HUI-BASE-BE-06](./UT-HUI-BASE-BE-06.md) | BitacoraService: punto único para registrar eventos | UT-HUI-BASE-BE-03 |
| [UT-HUI-BASE-BE-05](./UT-HUI-BASE-BE-05.md) | Test de integración de RLS como app_runtime | UT-HUI-BASE-BE-02, UT-HUI-BASE-BE-04, UT-HUI-BASE-BE-06 |
| [UT-HUI-BASE-BE-07](./UT-HUI-BASE-BE-07.md) | Una consulta mal formada responde 400 | — |
| [UT-HUI-BASE-BE-08](./UT-HUI-BASE-BE-08.md) | La web declara su aislamiento entre orígenes | — |

**Cadena:** 01 → 02, 03 → 04, 06 → 05 (el test de RLS 05 se ejecuta al final, después de 02, 04 y 06).

## Criterios de aceptación cubiertos

| CA (HU-INICIAL-Base) | Descripción | UTs |
|---|---|---|
| CA01 | Tablas y roles sembrados | 01, 03 |
| CA02 | Admin inicial creado | 04 |
| CA03 | Idempotencia | 04 |
| CA04 | Fallo de arranque sin variables | 04 |
| CA05 | Tablas con BaseModel | 01, 03 |
| CA06 | RLS sin contexto y con correo de login | 01, 05 |
| CA07 | Conexión con app_runtime | 02 |
| CA08 | `bitacora` de solo inserción | 01, 02, 05 |
| CA09 | `BitacoraService.registrar` | 06 |
| CA15 | Consulta mal formada | 07 |
| CA16 | Aislamiento de la web | 08 |

## Follow-ups (no se implementan en estas UT)

- Alta, edición y baja de usuarios por el administrador (HU futura).
- Rotación de la contraseña del administrador inicial.

## Qué NO incluyen estas UT

- Login, refresh, logout y recuperación (HU siguientes).
- Interfaz web o mobile: esta HU solo toca backend e infraestructura.
