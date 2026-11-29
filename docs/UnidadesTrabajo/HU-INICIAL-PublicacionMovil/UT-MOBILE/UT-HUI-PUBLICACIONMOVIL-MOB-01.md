# UT-HUI-PUBLICACIONMOVIL-MOB-01 — Firma propia y versión ofuscada

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-PUBLICACIONMOVIL-MOB-01` |
| **Nombre** | Firma propia y versión ofuscada |
| **Historia** | HU-INICIAL-PublicacionMovil-MOB |
| **Depende de** | — |

## Antes de implementar

[SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Solicitud de negocio

La versión de publicación se firmaba con la clave de depuración, que es pública.

## Objetivo

Solo se publica con la clave del proyecto.

## Alcance

Firma desde un archivo que git ignora, fallo explicado si falta, y la guía de compilación ofuscada.

Archivos esperados (crear/tocar):

- `projects/mobile/android/app/build.gradle.kts`
- `projects/mobile/android/key.properties.example`
- `projects/mobile/test/plataforma_segura_test.dart`
- `docs/INFRAESTRUCTURA.md`

## Seguridad

MASVS CODE.

## Fuera de alcance (no tocar)

`lib/`, backend y web.

## Resultado esperado

Sin clave no hay versión de publicación.

## Validación

1. `flutter analyze` y `flutter test`.
2. Abuso rechazado: `flutter build apk --release` sin la clave falla.
3. Con una clave desechable, `apksigner verify --print-certs` muestra esa clave.
4. El binario ofuscado no contiene nombres de clases; el no ofuscado sí.
