plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.morelli.mozart"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.morelli.mozart"
        minSdk = 24
        targetSdk = 36
        versionCode = (System.getenv("MOZART_VERSION_CODE") ?: "1").toInt()
        versionName = "1.0"
    }
    // Firma di caricamento per Google Play: i dati arrivano solo da variabili d'ambiente (segreti di GitHub), mai dal repository.
    val ksPath = System.getenv("MOZART_KEYSTORE")
    signingConfigs {
        if (ksPath != null && file(ksPath).exists()) create("upload") {
            storeFile = file(ksPath)
            storePassword = System.getenv("MOZART_KS_PASSWORD")
            keyAlias = System.getenv("MOZART_KEY_ALIAS")
            keyPassword = System.getenv("MOZART_KEY_PASSWORD")
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfigs.findByName("upload")?.let { signingConfig = it }
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("com.google.android.play:app-update:2.1.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.11.0")
}

// Il contenuto dell'app è lo stesso di iPad/iPhone, nella versione Store (senza funzioni da siti esterni).
val buildWeb by tasks.registering(Exec::class) {
    workingDir = rootProject.projectDir.parentFile
    environment("MOZART_STORE", "1")
    commandLine("python3", "leggio/build.py", "--ios", layout.projectDirectory.dir("src/main/assets/web").asFile.absolutePath)
}
tasks.named("preBuild") { dependsOn(buildWeb) }
