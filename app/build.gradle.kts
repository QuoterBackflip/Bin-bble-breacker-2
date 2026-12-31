plugins { id("com.android.application") }

// Jeder Bau auf GitHub bekommt automatisch eine höhere Nummer, damit Updates drüber installieren.
val build = (System.getenv("GITHUB_RUN_NUMBER") ?: "0").toInt()

android {
    namespace = "com.quoterbackflip.bubblebreaker"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.quoterbackflip.bubblebreaker"
        minSdk = 26
        targetSdk = 36
        versionCode = 1000 + build
        versionName = "1.%02d.%02d".format(build / 100, build % 100)
    }
    signingConfigs {
        // Nur zum Ausprobieren, solange der geheime Schlüssel nicht hinterlegt ist
        getByName("debug") { storeFile = file("test.keystore"); storePassword = "android"; keyAlias = "androiddebugkey"; keyPassword = "android" }
        // Geheimer Release-Schlüssel: liegt nie im Projekt, GitHub reicht ihn beim Bauen herein
        create("release") {
            System.getenv("RELEASE_KEYSTORE")?.let { storeFile = file(it) }
            storePassword = System.getenv("RELEASE_PASSWORD"); keyAlias = "bubblebreaker"; keyPassword = System.getenv("RELEASE_PASSWORD")
        }
    }
    buildTypes { getByName("release") {
        isMinifyEnabled = false
        signingConfig = signingConfigs.getByName(if (System.getenv("RELEASE_KEYSTORE") != null) "release" else "debug")
    } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}

dependencies {
    // Fragt den Play Store nach einer neueren Version
    implementation("com.google.android.play:app-update:2.1.0")
    // Freiwillige Unterstützung über Google Play
    implementation("com.android.billingclient:billing:9.2.1")
    // Kommt sonst über die Google-Bibliotheken als veraltete 1.1.0 mit, Google Play warnt davor
    implementation("androidx.fragment:fragment:1.8.9")
    // Gleiche Kotlin-Version für alle Bibliotheken, sonst sind Klassen doppelt
    implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.8.22"))
}
