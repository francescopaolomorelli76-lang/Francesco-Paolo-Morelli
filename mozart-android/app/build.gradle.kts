plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.morelli.mozart"
    compileSdk = 34
    defaultConfig {
        applicationId = "com.morelli.mozart"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }
    buildTypes {
        release { isMinifyEnabled = false }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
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
