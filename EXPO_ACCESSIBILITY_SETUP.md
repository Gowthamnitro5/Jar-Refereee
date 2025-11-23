# Accessibility Service Setup for Expo

## ⚠️ Important: Expo Go Limitations

**Expo Go does NOT support custom native modules**, including Accessibility Service. The current implementation uses a **simulation mode** for development.

## 🧪 Development Mode (Current - Expo Go)

### How It Works Now:
1. The Permission Screen uses `AsyncStorage` to simulate permission state
2. Tapping the toggle in **development mode** simulates granting permission
3. This allows you to test the UI flow without native modules

### To Test:
1. Run the app in Expo Go
2. Navigate to Permission screen
3. Tap "Enable Accessibility Access" toggle
4. It will simulate permission grant (stored in AsyncStorage)
5. Continue with the flow

## 🚀 Production Setup (Expo Development Build)

To use **real Accessibility Service**, you need to create a **Development Build**:

### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
eas login
```

### Step 2: Configure app.json
Add to `app.json`:
```json
{
  "expo": {
    "plugins": [
      [
        "expo-build-properties",
        {
          "android": {
            "compileSdkVersion": 34,
            "targetSdkVersion": 34
          }
        }
      ]
    ]
  }
}
```

### Step 3: Create Native Directories
```bash
npx expo prebuild
```

This creates `android/` and `ios/` directories.

### Step 4: Create Native Module

Create `android/app/src/main/java/com/jarreferee/AccessibilityModule.kt`:

```kotlin
package com.jarreferee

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
        val isEnabled = enabledServices.any { it.resolveInfo.serviceInfo.name == serviceName }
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

### Step 5: Create Accessibility Service

Create `android/app/src/main/java/com/jarreferee/JarAccessibilityService.kt`:

```kotlin
package com.jarreferee

import android.accessibilityservice.AccessibilityService
import android.view.accessibility.AccessibilityEvent
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule

class JarAccessibilityService : AccessibilityService() {
    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Detect UPI app launches and extract amounts
        // Send events to React Native via EventEmitter
    }

    override fun onInterrupt() {}
}
```

### Step 6: Update PermissionService.ts

Replace the simulation code with:

```typescript
import { NativeModules, NativeEventEmitter } from 'react-native';
const { AccessibilityModule } = NativeModules;

async checkAccessibilityPermission(): Promise<boolean> {
  return await AccessibilityModule.isServiceEnabled();
}

async openAccessibilitySettings(): Promise<void> {
  await AccessibilityModule.openAccessibilitySettings();
}
```

### Step 7: Build Development Client

```bash
eas build --profile development --platform android
```

Or build locally:
```bash
cd android
./gradlew assembleDebug
```

### Step 8: Install Development Build

Install the generated APK on your device (not Expo Go).

## 📱 Testing in Expo Go (Current)

For now, the app works in **simulation mode**:

1. **Permission Screen**: Tap toggle to simulate grant
2. **Transaction Detection**: Manually trigger via "Start Shopping" button
3. **All flows work**: You can test the complete UI/UX

## 🔄 Migration Path

1. **Phase 1 (Now)**: UI/UX prototype with simulation ✅
2. **Phase 2**: Create Development Build
3. **Phase 3**: Implement native modules
4. **Phase 4**: Replace simulation with real service

## 📝 Notes

- The simulation allows full UI testing
- Real Accessibility Service requires Development Build
- Production app must use Development Build or bare React Native
- Expo Go is only for initial prototyping



