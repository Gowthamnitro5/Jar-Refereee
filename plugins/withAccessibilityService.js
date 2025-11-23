const { withAndroidManifest, withStringsXml, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Config plugin to add Accessibility Service configuration to AndroidManifest.xml
 */
const withAccessibilityService = (config) => {
  // Step 1: Add service to AndroidManifest.xml
  config = withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    const { manifest } = androidManifest;

    if (!manifest.application) {
      manifest.application = [{}];
    }

    const application = manifest.application[0];

    // Add accessibility service
    if (!application.service) {
      application.service = [];
    }

    // Check if service already exists
    const serviceExists = application.service.some(
      (service) => service.$?.['android:name'] === '.JarAccessibilityService'
    );

    if (!serviceExists) {
      application.service.push({
        $: {
          'android:name': '.JarAccessibilityService',
          'android:permission': 'android.permission.BIND_ACCESSIBILITY_SERVICE',
          'android:exported': 'false',
        },
        'intent-filter': [
          {
            action: [
              {
                $: {
                  'android:name': 'android.accessibilityservice.AccessibilityService',
                },
              },
            ],
          },
        ],
        'meta-data': [
          {
            $: {
              'android:name': 'android.accessibilityservice',
              'android:resource': '@xml/accessibility_service_config',
            },
          },
        ],
      });
    }

    return config;
  });

  // Step 2: Add strings resource
  config = withStringsXml(config, (config) => {
    config.modResults.resources.string = config.modResults.resources.string || [];
    
    // Add app name if not exists
    const hasAppName = config.modResults.resources.string.some(
      (str) => str.$.name === 'app_name'
    );
    
    if (!hasAppName) {
      config.modResults.resources.string.push({
        _: 'JarReferee',
        $: { name: 'app_name' },
      });
    }

    // Add accessibility service description
    const hasDescription = config.modResults.resources.string.some(
      (str) => str.$.name === 'accessibility_service_description'
    );

    if (!hasDescription) {
      config.modResults.resources.string.push({
        _: 'JarReferee monitors payment apps to help you control impulse spending. We never access your PINs, passwords, or sensitive data.',
        $: { name: 'accessibility_service_description' },
      });
    }

    return config;
  });

  // Step 3: Create accessibility_service_config.xml file
  config = withDangerousMod(config, [
    'android',
    async (config) => {
      const projectRoot = config.modRequest.platformProjectRoot;
      const xmlDir = path.join(projectRoot, 'app', 'src', 'main', 'res', 'xml');
      const xmlFile = path.join(xmlDir, 'accessibility_service_config.xml');

      // Create directory if it doesn't exist
      if (!fs.existsSync(xmlDir)) {
        fs.mkdirSync(xmlDir, { recursive: true });
      }

      // Create XML file
      const xmlContent = `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/accessibility_service_description"
    android:packageNames="com.phonepe.app,com.google.android.apps.nfc.payment,com.whatsapp,com.phonepe.smartmerchant,net.one97.paytm,com.mi.global.browser,com.android.chrome"
    android:accessibilityEventTypes="typeAllMask"
    android:accessibilityFlags="flagDefault|flagIncludeNotImportantViews|flagRetrieveInteractiveWindows"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:notificationTimeout="100"
    android:canRetrieveWindowContent="true"
    android:settingsActivity="com.gowtham235.JarReferee.MainActivity" />
`;

      fs.writeFileSync(xmlFile, xmlContent, 'utf8');
      return config;
    },
  ]);

  return config;
};

module.exports = withAccessibilityService;
