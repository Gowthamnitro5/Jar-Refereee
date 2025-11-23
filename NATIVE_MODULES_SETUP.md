# Native Modules Setup for Accessibility Service

## Overview
This document explains how the Accessibility Service is configured for production builds.

## Configuration Files

### 1. Config Plugin (`plugins/withAccessibilityService.js`)
- Automatically adds Accessibility Service to `AndroidManifest.xml` during build
- Adds required permissions
- Configures the service with proper intent filters

### 2. Accessibility Service Config (`android/app/src/main/res/xml/accessibility_service_config.xml`)
- Defines which apps to monitor (PhonePe, GPay, Paytm, etc.)
- Sets accessibility event types
- Configures service behavior

### 3. Strings Resource (`android/app/src/main/res/values/strings.xml`)
- Contains user-facing description of the accessibility service
- Shown in Android Accessibility Settings

## How It Works

### During EAS Build:
1. EAS runs `expo prebuild` automatically
2. Config plugin modifies `AndroidManifest.xml`
3. Adds Accessibility Service declaration
4. Adds required permissions
5. Builds native Android app

### In Production APK:
1. User installs APK
2. App requests Accessibility Service permission
3. User enables in Android Settings > Accessibility
4. Service starts monitoring payment apps
5. Detects UPI transactions and triggers overlay

## Native Code Structure

When you run `npx expo prebuild`, it creates:
```
android/
  app/
    src/
      main/
        java/
          com/
            gowtham235/
              JarReferee/
                MainActivity.kt
        res/
          xml/
            accessibility_service_config.xml
          values/
            strings.xml
        AndroidManifest.xml (auto-generated with service)
```

## Adding Native Module (Optional - for advanced features)

If you need to check service status from JavaScript:

1. Create `android/app/src/main/java/com/gowtham235/JarReferee/AccessibilityModule.kt`:
```kotlin
package com.gowtham235.JarReferee

import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

class AccessibilityModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    override fun getName(): String = "AccessibilityModule"

    @ReactMethod
    fun isServiceEnabled(promise: Promise) {
        val am = reactApplicationContext.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager
        val enabledServices = am.getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_ALL_MASK)
        val serviceName = reactApplicationContext.packageName + "/.JarAccessibilityService"
        val isEnabled = enabledServices.any { 
            it.resolveInfo.serviceInfo.name.contains("JarAccessibilityService") 
        }
        promise.resolve(isEnabled)
    }

    @ReactMethod
    fun openAccessibilitySettings(promise: Promise) {
        try {
            val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            reactApplicationContext.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }
}
```

2. Create `android/app/src/main/java/com/gowtham235/JarReferee/JarAccessibilityService.kt`:
```kotlin
package com.gowtham235.JarReferee

import android.accessibilityservice.AccessibilityService
import android.view.accessibility.AccessibilityEvent
import android.util.Log

class JarAccessibilityService : AccessibilityService() {
    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        event?.let {
            val packageName = it.packageName?.toString() ?: ""
            val className = it.className?.toString() ?: ""
            
            // Detect payment apps
            val paymentApps = listOf(
                "com.phonepe.app",
                "com.google.android.apps.nfc.payment",
                "net.one97.paytm"
            )
            
            if (paymentApps.contains(packageName)) {
                Log.d("JarReferee", "Payment app detected: $packageName")
                // Extract transaction details from accessibility events
                // Send to React Native via EventEmitter
            }
        }
    }

    override fun onInterrupt() {
        // Service interrupted
    }
    
    override fun onServiceConnected() {
        super.onServiceConnected()
        Log.d("JarReferee", "Accessibility Service Connected")
    }
}
```

3. Register module in `MainApplication.kt`:
```kotlin
import com.gowtham235.JarReferee.AccessibilityModule

override fun getPackages(): List<ReactPackage> {
    return listOf(
        MainReactPackage(this),
        object : ReactPackage {
            override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
                return listOf(AccessibilityModule(reactContext))
            }
            override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
                return emptyList()
            }
        }
    )
}
```

## Current Status

✅ **Config Plugin**: Created and added to app.json
✅ **AndroidManifest**: Will be auto-modified during build
✅ **Service Config XML**: Created for monitoring payment apps
✅ **Strings Resource**: Created with user-friendly description

## Testing

1. Build production APK: `eas build --platform android --profile production`
2. Install APK on device
3. Open app and go to Permissions screen
4. Tap "Enable Accessibility Service"
5. In Android Settings > Accessibility, find "JarReferee"
6. Enable it
7. Return to app - permission should be detected

## Notes

- The config plugin automatically handles AndroidManifest.xml modification
- No manual AndroidManifest editing needed
- Service will appear in Android Accessibility Settings after build
- Native module code is optional - current implementation works with AsyncStorage tracking

