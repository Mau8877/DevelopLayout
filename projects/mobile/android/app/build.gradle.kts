import java.util.Properties

plugins {
    id("com.android.application")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

// * Firma de release: la clave la pone cada equipo en `android/key.properties`
// * (ignorado por git; ver key.properties.example). Nunca va en el repositorio.
val archivoDeFirma = rootProject.file("key.properties")
val firma = Properties().apply {
    if (archivoDeFirma.exists()) archivoDeFirma.inputStream().use { load(it) }
}
val clavesDeFirma = listOf("storeFile", "storePassword", "keyAlias", "keyPassword")
val hayFirma = clavesDeFirma.all { !firma.getProperty(it).isNullOrBlank() }

android {
    namespace = "com.example.mobile"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    defaultConfig {
        // TODO: Specify your own unique Application ID (https://developer.android.com/studio/build/application-id.html).
        applicationId = "com.example.mobile"
        // You can update the following values to match your application needs.
        // For more information, see: https://flutter.dev/to/review-gradle-config.
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    signingConfigs {
        if (hayFirma) {
            create("release") {
                storeFile = rootProject.file(firma.getProperty("storeFile"))
                storePassword = firma.getProperty("storePassword")
                keyAlias = firma.getProperty("keyAlias")
                keyPassword = firma.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            // ! Nunca la clave de debug: es pública y cualquiera podría firmar
            // ! una actualización que el teléfono aceptaría como propia.
            if (hayFirma) signingConfig = signingConfigs.getByName("release")
        }
    }
}

// * Sin clave propia, el release se detiene con una explicación (debug no cambia).
gradle.taskGraph.whenReady {
    val pideRelease = allTasks.any {
        it.project == project && Regex("^(assemble|bundle|package)Release.*").matches(it.name)
    }
    if (pideRelease && !hayFirma) {
        throw GradleException(
            "Falta la firma de release: crea android/key.properties a partir de " +
                "android/key.properties.example (${clavesDeFirma.joinToString()})."
        )
    }
}

kotlin {
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
    }
}

flutter {
    source = "../.."
}
