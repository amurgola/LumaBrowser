plugins {
    id("com.android.application")
}

val releaseKeystore: String? = providers.environmentVariable("LUMA_ANDROID_KEYSTORE").orNull?.takeIf { it.isNotBlank() }

android {
    namespace = "com.lumabyte.luma.mobile"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.lumabyte.luma.mobile"
        minSdk = 29
        targetSdk = 36
        versionCode = providers.gradleProperty("lumaVersionCode").orNull?.toInt() ?: 1
        versionName = providers.gradleProperty("lumaVersionName").orNull ?: "0.1.0"
    }

    signingConfigs {
        if (releaseKeystore != null) {
            create("release") {
                storeFile = file(releaseKeystore)
                storePassword = providers.environmentVariable("LUMA_ANDROID_KEYSTORE_PASSWORD").orNull
                keyAlias = providers.environmentVariable("LUMA_ANDROID_KEY_ALIAS").orNull
                keyPassword = storePassword
            }
        }
    }

    buildTypes {
        getByName("debug") {
            applicationIdSuffix = ".debug"
        }
        getByName("release") {
            signingConfig = signingConfigs.findByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    testOptions {
        unitTests.isReturnDefaultValues = true
    }
}

dependencies {
    implementation(project(":shared"))
    implementation("com.google.android.gms:play-services-wearable:20.0.1")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20250517")
}
