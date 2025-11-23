# Production Permissions Setup

## Overview
This document explains how permissions work in the production APK build.

## Permissions Configured

### 1. Accessibility Service
- **Permission**: `BIND_ACCESSIBILITY_SERVICE`
- **Purpose**: Detect UPI transactions in real-time
- **How to Enable**:
  1. Tap "Enable Accessibility Service" button
  2. App opens Android Accessibility Settings
  3. Find "JarReferee" in the list
  4. Toggle it ON
  5. Return to app - permission will be detected

### 2. Overlay Permission
- **Permission**: `SYSTEM_ALERT_WINDOW`
- **Purpose**: Show blocking overlay during transactions
- **How to Enable**:
  1. Tap "Enable Overlay Permission" button
  2. App opens App Settings
  3. Go to: **App info > Advanced > Display over other apps** (or "Draw over other apps")
  4. Toggle "JarReferee" ON
  5. Return to app - permission will be detected

### 3. Notification Permission
- **Permission**: `POST_NOTIFICATIONS` (Android 13+)
- **Purpose**: Send transaction alerts and reminders
- **How to Enable**:
  1. Tap "Enable Notification Access" button
  2. App requests notification permission directly (Android 13+)
  3. Or opens App Settings (older Android)
  4. Enable notifications for JarReferee
  5. Return to app - permission will be detected

## Implementation Details

### Permission Checking
- Uses `expo-notifications` for notification permission (real-time check)
- Uses AsyncStorage to track accessibility and overlay permissions
- Permissions are re-checked when app returns to foreground

### Settings Navigation
- **Accessibility**: Deep links to `android.settings.ACCESSIBILITY_SETTINGS`
- **Overlay**: Opens app settings (user navigates to overlay option)
- **Notification**: Uses `expo-notifications` API for direct permission request

## Notes for Users

1. **After enabling permissions**, return to the app
2. The app automatically detects permission changes when it comes to foreground
3. All three permissions must be enabled for full functionality
4. If permission is not detected, try:
   - Force close and reopen the app
   - Check that the permission is actually enabled in Android Settings
   - Re-enable the permission

## Future Enhancements

For full native permission checking (without relying on AsyncStorage), you would need to:
1. Create a custom native module for accessibility service checking
2. Use `Settings.canDrawOverlays()` via native module for overlay permission
3. The current implementation works but relies on user action to update permission state

