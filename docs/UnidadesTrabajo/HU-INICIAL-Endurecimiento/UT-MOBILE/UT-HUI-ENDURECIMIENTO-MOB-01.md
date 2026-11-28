# UT-HUI-ENDURECIMIENTO-MOB-01 — Firma de release, capturas y ofuscación

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-ENDURECIMIENTO-MOB-01` |
| **Nombre** | Firma de release, capturas y ofuscación |
| **Historia** | HU-INICIAL-Endurecimiento-MOB |
| **Depende de** | — |

## Antes de implementar

[SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md#checklist-masvs-210-mobile).

## Solicitud de negocio

El release se firmaba con la clave de depuración, que es pública.

## Objetivo

Un release que solo se firma con la clave del proyecto y no deja capturar pantallas.

## Alcance

Archivos esperados (crear/tocar), bajo `projects/mobile/`:
`android/app/build.gradle.kts`, `android/key.properties.example`,
`MainActivity.kt`, `ios/Runner/SceneDelegate.swift` y
`test/plataforma_segura_test.dart`. La guía va en `docs/INFRAESTRUCTURA.md`.

## Seguridad

MASVS CODE (firma y ofuscación), STORAGE y PLATFORM (capturas).

## Fuera de alcance (no tocar)

`lib/`, el backend y la web.

## Resultado esperado

Sin clave, el release se detiene; con ella, sale firmado y ofuscado.

## Validación

1. `flutter analyze` y `flutter test`.
2. `flutter build apk --release` sin `key.properties`: falla con la explicación.
3. Con una clave desechable: `apksigner verify --print-certs` muestra esa clave.
4. El binario ofuscado no contiene nombres de clases de la app; el no ofuscado sí.
5. En un teléfono Android con el release: la captura queda bloqueada, la ventana figura como `SECURE` y `adb exec-out screencap` sale en negro (comprobado en Android 16).
