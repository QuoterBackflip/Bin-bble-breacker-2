plugins { id("com.android.application") }

// Jeder Bau auf GitHub bekommt automatisch eine höhere Nummer, damit Updates drüber installieren.
val build = (System.getenv("GITHUB_RUN_NUMBER") ?: "0").toInt()

android {
    namespace = "com.quoterbackflip.bubblebreaker"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.quoterbackflip.bubblebreaker"
        minSdk = 26
        targetSdk = 35
        versionCode = 1000 + build
        versionName = "1.%02d.%02d".format(build / 100, build % 100)
    }
    // Fester Test-Schlüssel: gleiche Signatur bei jedem Bau. Für den Play Store braucht es später einen eigenen, geheimen.
    signingConfigs { getByName("debug") {
        storeFile = file("test.keystore"); storePassword = "android"; keyAlias = "androiddebugkey"; keyPassword = "android"
    } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
