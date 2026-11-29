package com.example.mobile

import android.content.pm.ApplicationInfo
import android.os.Bundle
import android.view.WindowManager
import io.flutter.embedding.android.FlutterActivity

class MainActivity : FlutterActivity() {
    // * Fuera de debug, el sistema no deja capturar ni grabar la pantalla y la
    // * vista de apps recientes sale en blanco: se escriben contraseñas y se ven
    // * sesiones (MASVS-STORAGE y PLATFORM).
    override fun onCreate(savedInstanceState: Bundle?) {
        if (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE == 0) {
            window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        }
        super.onCreate(savedInstanceState)
    }
}
