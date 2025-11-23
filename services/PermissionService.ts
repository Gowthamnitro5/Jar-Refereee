import { Linking, Platform, NativeModules } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

/**
 * Permission Service - Handles Accessibility Service permissions
 * 
 * EXPO GO LIMITATION: Expo Go doesn't support custom native modules.
 * This service uses AsyncStorage to simulate permission state for development.
 * 
 * For production, you need:
 * 1. Expo Development Build (npx expo prebuild)
 * 2. Native module implementation
 * 3. Replace this with actual native module calls
 */

export interface PermissionStatus {
  granted: boolean;
  canRequest: boolean;
}

const PERMISSION_STORAGE_KEYS = {
  accessibility: '@jarreferee:accessibility_permission',
  overlay: '@jarreferee:overlay_permission',
  notification: '@jarreferee:notification_permission',
};

export interface AllPermissionsStatus {
  accessibility: boolean;
  overlay: boolean;
  notification: boolean;
  allGranted: boolean;
}

class PermissionService {
  /**
   * Check if Accessibility Service permission is granted
   * 
   * In Production: Checks stored permission state (updated when user grants)
   * Note: Full accessibility service check requires native module implementation
   */
  async checkAccessibilityPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }
    
    try {
      // Try native module if available (for custom native builds)
      if (NativeModules.AccessibilityModule && NativeModules.AccessibilityModule.isServiceEnabled) {
        const isEnabled = await NativeModules.AccessibilityModule.isServiceEnabled();
        if (isEnabled) {
          await AsyncStorage.setItem(PERMISSION_STORAGE_KEYS.accessibility, 'true');
        }
        return isEnabled;
      }
      
      // Fallback: Check stored permission state
      // In production, when user enables accessibility service and returns to app,
      // we'll update this value. For now, we rely on user action.
      const stored = await AsyncStorage.getItem(PERMISSION_STORAGE_KEYS.accessibility);
      return stored === 'true';
    } catch (error) {
      console.error('Error checking accessibility permission:', error);
      // Fallback to stored value
      try {
        const stored = await AsyncStorage.getItem(PERMISSION_STORAGE_KEYS.accessibility);
        return stored === 'true';
      } catch {
        return false;
      }
    }
  }

  /**
   * Check if Overlay Permission is granted
   * 
   * In Production: Checks Settings.canDrawOverlays() using native module
   */
  async checkOverlayPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }
    
    try {
      // Try to use native module if available (production build)
      if (NativeModules.SettingsManager) {
        return await NativeModules.SettingsManager.canDrawOverlays();
      }
      
      // Fallback: Check using Android API via Linking
      // We'll use a workaround by trying to open overlay settings and checking result
      const stored = await AsyncStorage.getItem(PERMISSION_STORAGE_KEYS.overlay);
      if (stored === 'true') {
        return true;
      }
      
      // In production, we can check by attempting to create a test overlay
      // For now, return stored value or false
      return stored === 'true';
    } catch (error) {
      console.error('Error checking overlay permission:', error);
      // Fallback to stored value
      try {
        const stored = await AsyncStorage.getItem(PERMISSION_STORAGE_KEYS.overlay);
        return stored === 'true';
      } catch {
        return false;
      }
    }
  }

  /**
   * Check if Notification Permission is granted
   * 
   * In Production: Checks actual notification permission status
   */
  async checkNotificationPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }
    
    try {
      // Use expo-notifications to check actual permission status
      const { status } = await Notifications.getPermissionsAsync();
      const granted = status === 'granted';
      
      // Update stored value
      if (granted) {
        await AsyncStorage.setItem(PERMISSION_STORAGE_KEYS.notification, 'true');
      }
      
      return granted;
    } catch (error) {
      console.error('Error checking notification permission:', error);
      // Fallback to stored value
      try {
        const stored = await AsyncStorage.getItem(PERMISSION_STORAGE_KEYS.notification);
        return stored === 'true';
      } catch {
        return false;
      }
    }
  }

  /**
   * Check all permissions status
   */
  async checkAllPermissions(): Promise<AllPermissionsStatus> {
    const [accessibility, overlay, notification] = await Promise.all([
      this.checkAccessibilityPermission(),
      this.checkOverlayPermission(),
      this.checkNotificationPermission(),
    ]);

    return {
      accessibility,
      overlay,
      notification,
      allGranted: accessibility && overlay && notification,
    };
  }

  /**
   * Open Android Accessibility Settings
   * 
   * In Production: Deep links directly to Accessibility settings
   */
  async openAccessibilitySettings(): Promise<void> {
    if (Platform.OS !== 'android') {
      return;
    }

    try {
      // Try to open accessibility settings directly using Android intent
      const url = 'android.settings.ACCESSIBILITY_SETTINGS';
      const canOpen = await Linking.canOpenURL(url);
      
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        // Fallback: Open general settings
        await Linking.openSettings();
      }
    } catch (error) {
      console.error('Error opening accessibility settings:', error);
      // Fallback to app settings
      try {
        await Linking.openSettings();
      } catch (fallbackError) {
        console.error('Error opening settings:', fallbackError);
      }
    }
  }

  /**
   * Open Android Overlay Settings
   * 
   * In Production: Opens app settings where user can enable overlay permission
   * Note: Direct overlay permission dialog requires native code, so we open app settings
   */
  async openOverlaySettings(): Promise<void> {
    if (Platform.OS !== 'android') {
      return;
    }

    try {
      // Open app settings where user can find "Display over other apps" or "Draw over other apps"
      // In app settings, they need to go to: App info > Advanced > Display over other apps
      await Linking.openSettings();
    } catch (error) {
      console.error('Error opening overlay settings:', error);
    }
  }

  /**
   * Open Android Notification Settings
   * 
   * In Production: Requests notification permission or opens settings
   */
  async openNotificationSettings(): Promise<void> {
    if (Platform.OS !== 'android') {
      return;
    }

    try {
      // First, try to request permission directly (Android 13+)
      const { status } = await Notifications.getPermissionsAsync();
      
      if (status === 'undetermined') {
        // Request permission directly
        const { status: newStatus } = await Notifications.requestPermissionsAsync();
        if (newStatus === 'granted') {
          await AsyncStorage.setItem(PERMISSION_STORAGE_KEYS.notification, 'true');
          return;
        }
      }
      
      // If already denied or needs to be changed, open app settings
      await Linking.openSettings();
    } catch (error) {
      console.error('Error opening notification settings:', error);
      // Fallback to app settings
      try {
        await Linking.openSettings();
      } catch (fallbackError) {
        console.error('Error opening settings:', fallbackError);
      }
    }
  }

  /**
   * Simulate permission grant (for Expo Go development)
   * In production, this would be set by the native module when user grants permission
   */
  async simulatePermissionGrant(permissionType: 'accessibility' | 'overlay' | 'notification'): Promise<void> {
    try {
      const key = PERMISSION_STORAGE_KEYS[permissionType];
      if (!key) {
        console.error(`Invalid permission type: ${permissionType}`);
        return;
      }
      await AsyncStorage.setItem(key, 'true');
    } catch (error) {
      console.error(`Error simulating ${permissionType} permission grant:`, error);
    }
  }

  /**
   * Simulate permission revoke (for testing)
   */
  async simulatePermissionRevoke(permissionType: 'accessibility' | 'overlay' | 'notification'): Promise<void> {
    try {
      const key = PERMISSION_STORAGE_KEYS[permissionType];
      if (!key) {
        console.error(`Invalid permission type: ${permissionType}`);
        return;
      }
      await AsyncStorage.setItem(key, 'false');
    } catch (error) {
      console.error(`Error simulating ${permissionType} permission revoke:`, error);
    }
  }

  /**
   * Listen for permission changes
   * 
   * In Expo Go: Polls AsyncStorage when app becomes active
   * In Production: Listens to native module events
   */
  setupPermissionListener(callback: (granted: boolean) => void): () => void {
    // For Expo Go: We'll check on app state change
    // In production, this would be:
    // const { AccessibilityModule } = NativeModules;
    // const eventEmitter = new NativeEventEmitter(AccessibilityModule);
    // const subscription = eventEmitter.addListener('PermissionChanged', callback);
    // return () => subscription.remove();
    
    // Return no-op for now (permission checking happens in component)
    return () => {};
  }

  /**
   * Get permission status
   */
  async getPermissionStatus(): Promise<PermissionStatus> {
    const granted = await this.checkAccessibilityPermission();
    return {
      granted,
      canRequest: !granted,
    };
  }
}

export const permissionService = new PermissionService();

