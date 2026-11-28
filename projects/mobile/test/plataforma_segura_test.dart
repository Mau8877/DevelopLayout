import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

/// Configuración nativa de la que depende la auditoría OWASP (MASVS). Lee los
/// archivos: el comportamiento en un dispositivo se comprueba aparte.
void main() {
  String leer(String ruta) => File(ruta).readAsStringSync();

  String actividadPrincipal() => Directory('android/app/src/main/kotlin')
      .listSync(recursive: true)
      .whereType<File>()
      .singleWhere((f) => f.path.endsWith('MainActivity.kt'))
      .readAsStringSync();

  test('el release de Android nunca se firma con la clave de debug', () {
    final gradle = leer('android/app/build.gradle.kts');

    expect(gradle, isNot(contains('getByName("debug")')));
    expect(gradle, contains('Falta la firma de release'));
  });

  test('la clave de firma no puede entrar al repositorio', () {
    final ignorados = leer('android/.gitignore').split('\n').map((l) => l.trim());
    final ejemplo = leer('android/key.properties.example').split('\n');

    expect(ignorados, containsAll(['key.properties', '**/*.keystore', '**/*.jks']));
    for (final clave in ['storeFile', 'storePassword', 'keyAlias', 'keyPassword']) {
      expect(ejemplo.map((l) => l.trim()), contains('$clave='));
    }
  });

  test('Android bloquea las capturas fuera de debug', () {
    final actividad = actividadPrincipal();

    expect(actividad, contains('FLAG_DEBUGGABLE == 0'));
    expect(actividad, contains('addFlags(WindowManager.LayoutParams.FLAG_SECURE)'));
  });

  test('iOS tapa la pantalla antes de que el sistema la guarde', () {
    final escena = leer('ios/Runner/SceneDelegate.swift');

    expect(escena, contains('sceneWillResignActive'));
    expect(escena, contains('sceneDidBecomeActive'));
    expect(escena, contains('removeFromSuperview'));
  });
}
