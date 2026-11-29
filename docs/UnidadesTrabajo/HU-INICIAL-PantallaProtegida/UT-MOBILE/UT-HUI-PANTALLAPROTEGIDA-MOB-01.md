# UT-HUI-PANTALLAPROTEGIDA-MOB-01 — Bloqueo de capturas y vista de apps recientes

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-PANTALLAPROTEGIDA-MOB-01` |
| **Nombre** | Bloqueo de capturas y vista de apps recientes |
| **Historia** | HU-INICIAL-PantallaProtegida-MOB |
| **Depende de** | — |

## Antes de implementar

[SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Solicitud de negocio

Las pantallas con contraseñas se podían capturar.

## Objetivo

Fuera de depuración no se capturan.

## Alcance

Ventana protegida en Android y cubierta en iOS al dejar de estar activa.

Archivos esperados (crear/tocar):

- `MainActivity.kt`
- `projects/mobile/ios/Runner/SceneDelegate.swift`
- `projects/mobile/test/plataforma_segura_test.dart`

## Seguridad

MASVS STORAGE y PLATFORM.

## Fuera de alcance (no tocar)

`lib/`.

## Resultado esperado

Las capturas quedan bloqueadas.

## Validación

1. `flutter analyze` y `flutter test`.
2. Abuso rechazado: en un teléfono Android con la versión de publicación, la captura queda bloqueada y `adb exec-out screencap` sale en negro.
