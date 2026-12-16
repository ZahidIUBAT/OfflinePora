import com.android.build.api.dsl.ApplicationExtension
import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_11)
    }
}

// ---------------------------------------------------------------------------
// Signing
//
// signing/offlinepora.p12 is this project's own self-signed release key. It is
// deliberately public and committed: APKs are sideloaded from GitHub Releases,
// and a key that exists only on one laptop would make every CI build
// un-installable over the previous one (Android refuses an update whose
// signature changed). CI can override with secrets (see build.yml).
// ---------------------------------------------------------------------------
val keystoreFile = rootProject.file("signing/offlinepora.p12")
val hasKeystore = keystoreFile.exists()
val ksStorePassword = System.getenv("OFFLINEPORA_KEYSTORE_PASSWORD")?.takeIf { it.isNotBlank() } ?: "offlinepora-release"
val ksAlias = System.getenv("OFFLINEPORA_KEY_ALIAS")?.takeIf { it.isNotBlank() } ?: "offlinepora"
val ksKeyPassword = System.getenv("OFFLINEPORA_KEY_PASSWORD")?.takeIf { it.isNotBlank() } ?: ksStorePassword

// Version metadata comes from CI (tag name / run number) so the installed APK
// always matches the release it was downloaded from.
val vName = (project.findProperty("offlineporaVersionName") as String?)?.takeIf { it.isNotBlank() } ?: "0.1.0"
val vCode = (project.findProperty("offlineporaVersionCode") as String?)?.toIntOrNull() ?: 1

extensions.configure<ApplicationExtension> {
    namespace = "com.zahidiubat.offlinepora"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.zahidiubat.offlinepora"
        // Android 16 (API 36) is the floor, as chosen for this app.
        minSdk = 36
        targetSdk = 36
        versionCode = vCode
        versionName = vName
    }

    signingConfigs {
        create("release") {
            if (hasKeystore) {
                storeFile = keystoreFile
                storePassword = ksStorePassword
                keyAlias = ksAlias
                keyPassword = ksKeyPassword
                storeType = "PKCS12"
            }
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (!hasKeystore) {
                throw GradleException(
                    "signing/offlinepora.p12 is missing. It is committed on purpose; restore it."
                )
            }
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += setOf(
                "META-INF/LICENSE*",
                "META-INF/NOTICE*",
                "META-INF/*.kotlin_module",
                "DebugProbesKt.bin"
            )
        }
    }

    lint {
        abortOnError = true
        checkReleaseBuilds = true
        warningsAsErrors = false
        disable += setOf(
            "UnusedResources", "MissingTranslation", "HardcodedText",
            "IconMissingDensityFolder", "UnusedIds"
        )
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.kotlinx.coroutines.android)
    debugImplementation(libs.androidx.ui.tooling)
    testImplementation(libs.junit)
}

// Give the release APK a recognisable file name on the Releases page:
// OfflinePora-<version>-release.apk (the debug build keeps the default name).
androidComponents {
    onVariants(selector().withBuildType("release")) { variant ->
        val name = (project.findProperty("offlineporaVersionName") as String?)?.takeIf { it.isNotBlank() } ?: "0.1.0"
        variant.outputs.forEach { output ->
            val o = output as? com.android.build.api.variant.impl.VariantOutputImpl ?: return@forEach
            o.outputFileName.set("OfflinePora-$name-release.apk")
        }
    }
}

// A failing unit test must say which assertion failed and what it saw.
tasks.withType(org.gradle.api.tasks.testing.Test::class.java).configureEach {
    testLogging {
        events("failed")
        exceptionFormat = org.gradle.api.tasks.testing.logging.TestExceptionFormat.FULL
        showStackTraces = true
    }
}
