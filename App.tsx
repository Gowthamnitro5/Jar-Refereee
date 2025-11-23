import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  TextInput,
  PanResponder,
  Platform,
  AppState as RNAppState,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import type { AppStateStatus } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
// import { useFonts } from 'expo-font'; // Will be used when custom fonts are added
import { initializeDatabase, UserSettingsDB, StatsDB, Stats, TransactionsDB } from './services/DatabaseService';
import { ruleEngine } from './services/RuleEngine';
import { refereeAPI, taxAPI, goldAPI } from './services/api';
import { geminiService, ChatMessage } from './services/GeminiService';
import {
  Gift,
  AlertCircle,
  MessageCircle,
  Snowflake,
  TrendingUp,
  RotateCcw,
  CreditCard,
  Shield,
  Skull,
  Coins,
  ArrowRight,
  Share2,
  ShoppingBag,
  CheckCircle,
  Circle,
  Eye,
  Layers,
  Bell,
  Home,
  Settings,
  Bot,
  Wallet,
  Search,
  User,
  Calendar,
  BarChart3,
  PiggyBank,
  ArrowUp,
  ArrowDown,
  DollarSign,
  TrendingDown,
  Clock,
  Target,
  PieChart,
  Activity,
  Zap,
  Star,
  Award,
  ChevronRight,
  MoreVertical,
  Copy,
  RefreshCw,
  Grid3x3,
  FileText,
} from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

// Design System Colors (Updated to match professional fintech design)
const COLORS = {
  background: '#0D0D0D',
  backgroundAlt: '#121212',
  backgroundCard: '#1A1A1A',
  gold: '#F2C94C',
  purple: '#8B5CF6',
  purpleLight: '#A78BFA',
  purpleDark: '#6D28D9',
  purpleAccent: '#9333EA',
  purpleGradientLight: '#B794F6',
  purpleGradientDark: '#7C3AED',
  alertRed: '#FF4D4D',
  safeBlue: '#00F0FF',
  successGreen: '#00E096',
  white: '#FFFFFF',
  grey: '#666666',
  greyLight: '#999999',
  greyDark: '#333333',
  darkGrey: '#1A1A1A',
  darkRed: '#2A0000',
  orange: '#FF9500',
  moneyBagBeige: '#E8D5B7',
  moneyBagBrown: '#8B6F47',
  banknoteGreen: '#2D5016',
  banknoteGreenLight: '#4A7C2A',
};

// Type definitions
type RootStackParamList = {
  Splash: undefined;
  Onboarding1: undefined;
  Onboarding2: undefined;
  Onboarding3: undefined;
  Permission: undefined;
  Contract: undefined;
  MainTabs: undefined;
  TriggerOverlay: { completePayment?: boolean; amount?: string } | undefined;
  Alert: undefined;
  ChatScreen: undefined;
  TaxDeal: undefined;
  Unlock: undefined;
  FreezeScreen: undefined;
  Thaw: undefined;
  PaymentSuccess: { amount: string };
};

type MainTabParamList = {
  HomeTab: undefined;
  VaultTab: undefined;
  RefereeAITab: undefined;
  SettingsTab: undefined;
};

// App Context for State Management
interface AppState {
  dailyLimit: number;
  personality: 'guardian' | 'roaster';
  saves: number;
  fouls: number;
  goldEarned: number;
  totalSaved: number;
  totalTaxPaid: number;
}

const AppContext = createContext<{
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
  refreshStats: () => Promise<void>;
}>({
  state: {
    dailyLimit: 2000,
    personality: 'roaster',
    saves: 3,
    fouls: 2,
    goldEarned: 5,
    totalSaved: 10500,
    totalTaxPaid: 700,
  },
  updateState: () => {},
  refreshStats: async () => {},
});

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Screen 0: Splash Screen
function SplashScreen({ navigation }: any) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const dot1Anim = useRef(new Animated.Value(0.3)).current;
  const dot2Anim = useRef(new Animated.Value(0.3)).current;
  const dot3Anim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    // Logo fade in and scale animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Loading dots animation
    const dotAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(dot1Anim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(dot1Anim, {
          toValue: 0.3,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    const dot2Animation = Animated.loop(
      Animated.sequence([
        Animated.delay(200),
        Animated.timing(dot2Anim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(dot2Anim, {
          toValue: 0.3,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    const dot3Animation = Animated.loop(
      Animated.sequence([
        Animated.delay(400),
        Animated.timing(dot3Anim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(dot3Anim, {
          toValue: 0.3,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );

    dotAnimation.start();
    dot2Animation.start();
    dot3Animation.start();

    // Navigate to Onboarding1 after 2.5 seconds
    const timer = setTimeout(() => {
      navigation.replace('Onboarding1');
    }, 2500);

    return () => {
      clearTimeout(timer);
      dotAnimation.stop();
      dot2Animation.stop();
      dot3Animation.stop();
    };
  }, []);

  return (
    <View style={styles.splashContainer}>
      <StatusBar style="light" />
      {/* Purple Gradient Background with Radial Effect */}
      <LinearGradient
        colors={[COLORS.purpleGradientDark, COLORS.purpleGradientLight, COLORS.purple]}
        start={{ x: 0.5, y: 0.8 }}
        end={{ x: 0.5, y: 0 }}
        style={styles.splashGradient}
      >
        {/* Decorative Elements - Gold Coins */}
        <View style={styles.splashCoinLeft}>
          <View style={styles.coinContainer}>
            <Coins size={40} color={COLORS.gold} />
            <Text style={styles.coinSymbol}>₹</Text>
          </View>
        </View>
        <View style={styles.splashCoinRight}>
          <View style={styles.coinContainer}>
            <Coins size={35} color={COLORS.gold} />
            <Text style={styles.coinSymbol}>₹</Text>
          </View>
        </View>
        <View style={styles.splashCoinTopLeft}>
          <View style={styles.coinContainerSmall}>
            <Coins size={28} color={COLORS.gold} />
          </View>
        </View>
        <View style={styles.splashCoinTopRight}>
          <View style={styles.coinContainerSmall}>
            <Coins size={28} color={COLORS.gold} />
          </View>
        </View>

        {/* Decorative Elements - Banknotes */}
        <View style={styles.splashNoteLeft}>
          <View style={styles.banknoteContainer}>
            <Text style={styles.banknoteSymbol}>₹</Text>
          </View>
        </View>
        <View style={styles.splashNoteRight}>
          <View style={styles.banknoteContainer}>
            <Text style={styles.banknoteSymbol}>₹</Text>
          </View>
        </View>

        {/* Main Content */}
        <Animated.View
          style={[
            styles.splashLogoContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Money Bag Illustration */}
          <View style={styles.moneyBagContainer}>
            <View style={styles.moneyBag}>
              <Text style={styles.moneyBagSymbol}>₹</Text>
            </View>
            <View style={styles.moneyBagKnot} />
          </View>
          
          <Text style={styles.splashTitle}>Jar Referee</Text>
          <Text style={styles.splashSubtitle}>Your Financial Referee</Text>
        </Animated.View>

        <View style={styles.splashLoadingContainer}>
          <Animated.View style={[styles.splashDot, { opacity: dot1Anim }]} />
          <Animated.View style={[styles.splashDot, { opacity: dot2Anim }]} />
          <Animated.View style={[styles.splashDot, { opacity: dot3Anim }]} />
        </View>
      </LinearGradient>
    </View>
  );
}

// Consolidated Onboarding Screen
function OnboardingScreen1({ navigation }: any) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView 
        style={styles.onboardingScroll}
        contentContainerStyle={styles.onboardingContentConsolidated}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.onboardingAnimatedContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Hero Section */}
          <View style={styles.heroContainer}>
            <View style={styles.heroIconContainer}>
              <Shield size={70} color={COLORS.gold} />
            </View>
            <Text style={styles.headline}>Meet the Referee</Text>
            <Text style={styles.onboardingSubtitle}>Your financial guardian that stops impulse spending</Text>
          </View>
          
          {/* How It Works - Compact */}
          <View style={styles.onboardingCard}>
            <Text style={styles.onboardingCardTitle}>How it works</Text>
            <View style={styles.featureListCompact}>
              <View style={styles.featureItemCompact}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureNumber}>1</Text>
                </View>
                <Text style={styles.featureTitleCompact}>Detects</Text>
                <Text style={styles.featureDescriptionCompact}>Watches payment apps</Text>
              </View>
              
              <View style={styles.featureItemCompact}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureNumber}>2</Text>
                </View>
                <Text style={styles.featureTitleCompact}>Intervenes</Text>
                <Text style={styles.featureDescriptionCompact}>Blocks over-limit</Text>
              </View>
              
              <View style={styles.featureItemCompact}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureNumber}>3</Text>
                </View>
                <Text style={styles.featureTitleCompact}>Protects</Text>
                <Text style={styles.featureDescriptionCompact}>Gives you time</Text>
              </View>
            </View>
          </View>

          {/* Benefits - Compact Grid */}
          <View style={styles.benefitsGridCompact}>
            <View style={styles.benefitCardCompact}>
              <View style={[styles.benefitIconCompact, { backgroundColor: 'rgba(0, 240, 255, 0.2)' }]}>
                <Snowflake size={24} color={COLORS.safeBlue} />
              </View>
              <Text style={styles.benefitTitleCompact}>Freeze & Earn</Text>
              <Text style={styles.benefitTextCompact}>Earn gold in Jar app</Text>
            </View>
            
            <View style={styles.benefitCardCompact}>
              <View style={[styles.benefitIconCompact, { backgroundColor: 'rgba(242, 201, 76, 0.2)' }]}>
                <Coins size={24} color={COLORS.gold} />
              </View>
              <Text style={styles.benefitTitleCompact}>Pay Tax</Text>
              <Text style={styles.benefitTextCompact}>Auto-invest in gold</Text>
            </View>
            
            <View style={styles.benefitCardCompact}>
              <View style={[styles.benefitIconCompact, { backgroundColor: 'rgba(0, 224, 150, 0.2)' }]}>
                <TrendingUp size={24} color={COLORS.successGreen} />
              </View>
              <Text style={styles.benefitTitleCompact}>Build Wealth</Text>
              <Text style={styles.benefitTextCompact}>Grow your portfolio</Text>
            </View>
          </View>

          {/* CTA Button */}
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Permission')}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
            <ArrowRight size={20} color={COLORS.background} style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// Screen 2: Permission Request (The Handshake) - Updated with Checklist
function PermissionScreen({ navigation }: any) {
  const [permissions, setPermissions] = useState({
    accessibility: false,
    overlay: false,
    notification: false,
  });
  const appState = useRef<AppStateStatus>(RNAppState.currentState);

  useEffect(() => {
    // Check all permissions on mount
    checkAllPermissions();

    // Listen for app state changes (when user returns from settings)
    const subscription = RNAppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // User returned from settings, check permissions again
        checkAllPermissions();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  const checkAllPermissions = async () => {
    const { permissionService } = require('./services/PermissionService');
    const status = await permissionService.checkAllPermissions();
    setPermissions({
      accessibility: status.accessibility,
      overlay: status.overlay,
      notification: status.notification,
    });
  };

  const handleEnablePermission = async (type: 'accessibility' | 'overlay' | 'notification') => {
    const { permissionService } = require('./services/PermissionService');
    
    // Auto-enable all permissions on tap (skip Android settings)
    await permissionService.simulatePermissionGrant('accessibility');
    await permissionService.simulatePermissionGrant('overlay');
    await permissionService.simulatePermissionGrant('notification');
    
    // Update UI immediately
    setPermissions({
      accessibility: true,
      overlay: true,
      notification: true,
    });
  };

  const allGranted = permissions.accessibility && permissions.overlay && permissions.notification;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.permissionContainer} contentContainerStyle={styles.permissionContent}>
        <View style={styles.permissionHeader}>
          <Text style={styles.permissionTitle}>Enable Permissions</Text>
          <Text style={styles.permissionSubtitle}>
            These permissions allow real-time UPI transaction detection
          </Text>
        </View>

        <View style={styles.permissionCard}>
          <Text style={styles.permissionCardTitle}>Why we need these:</Text>
          <Text style={styles.permissionBodyText}>
            To stop impulse spending, Jar Referee needs to see when you open payment apps (like PhonePe, GPay) and show a warning overlay. We never see or record your PINs, passwords, or sensitive data.
          </Text>
        </View>

        {/* Permission Checklist */}
        <View style={styles.permissionChecklist}>
          {/* Accessibility Service */}
          <View style={[
            styles.permissionItem,
            permissions.accessibility && styles.permissionItemActive,
          ]}>
            <View style={styles.permissionItemLeft}>
              <View style={[
                styles.permissionIconContainer,
                permissions.accessibility && styles.permissionIconContainerActive,
              ]}>
                <Eye size={24} color={permissions.accessibility ? COLORS.successGreen : COLORS.white} />
              </View>
              <View style={styles.permissionItemText}>
                <Text style={styles.permissionItemTitle}>Accessibility Service</Text>
                <Text style={styles.permissionItemDescription}>
                  Lets us know when you open PhonePe, GPay, or other payment apps
                </Text>
                <Text style={styles.permissionItemHint}>
                  📱 In Settings: Look for "JarReferee" and turn it ON
                </Text>
              </View>
            </View>
            <View style={styles.permissionItemRight}>
              {permissions.accessibility ? (
                <CheckCircle size={28} color={COLORS.successGreen} />
              ) : (
                <TouchableOpacity
                  style={styles.permissionEnableButton}
                  onPress={() => handleEnablePermission('accessibility')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.permissionEnableButtonText}>Enable</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Overlay Permission */}
          <View style={[
            styles.permissionItem,
            permissions.overlay && styles.permissionItemActive,
          ]}>
            <View style={styles.permissionItemLeft}>
              <View style={[
                styles.permissionIconContainer,
                permissions.overlay && styles.permissionIconContainerActive,
              ]}>
                <Layers size={24} color={permissions.overlay ? COLORS.successGreen : COLORS.white} />
              </View>
              <View style={styles.permissionItemText}>
                <Text style={styles.permissionItemTitle}>Appear on Top</Text>
                <Text style={styles.permissionItemDescription}>
                  Allows us to show warning popup when you try to overspend
                </Text>
                <Text style={styles.permissionItemHint}>
                  📱 In Settings: Find "Appear on top" or "Display over other apps" and turn it ON
                </Text>
              </View>
            </View>
            <View style={styles.permissionItemRight}>
              {permissions.overlay ? (
                <CheckCircle size={28} color={COLORS.successGreen} />
              ) : (
                <TouchableOpacity
                  style={styles.permissionEnableButton}
                  onPress={() => handleEnablePermission('overlay')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.permissionEnableButtonText}>Enable</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Notification Access */}
          <View style={[
            styles.permissionItem,
            permissions.notification && styles.permissionItemActive,
          ]}>
            <View style={styles.permissionItemLeft}>
              <View style={[
                styles.permissionIconContainer,
                permissions.notification && styles.permissionIconContainerActive,
              ]}>
                <Bell size={24} color={permissions.notification ? COLORS.successGreen : COLORS.white} />
              </View>
              <View style={styles.permissionItemText}>
                <Text style={styles.permissionItemTitle}>Notifications</Text>
                <Text style={styles.permissionItemDescription}>
                  Sends alerts when you save money or earn gold
                </Text>
              </View>
            </View>
            <View style={styles.permissionItemRight}>
              {permissions.notification ? (
                <CheckCircle size={28} color={COLORS.successGreen} />
              ) : (
                <TouchableOpacity
                  style={styles.permissionEnableButton}
                  onPress={() => handleEnablePermission('notification')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.permissionEnableButtonText}>Enable</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {__DEV__ && !allGranted && (
          <View style={styles.devModeContainer}>
            <Text style={styles.devModeText}>
              ⚠️ Development Mode: Permissions require native modules.
            </Text>
            <Text style={styles.devModeSubtext}>
              Tap "Enable" buttons to simulate permission grants for testing.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={async () => {
            // Auto-enable all permissions if not already enabled
            if (!allGranted) {
              const { permissionService } = require('./services/PermissionService');
              await permissionService.simulatePermissionGrant('accessibility');
              await permissionService.simulatePermissionGrant('overlay');
              await permissionService.simulatePermissionGrant('notification');
              setPermissions({
                accessibility: true,
                overlay: true,
                notification: true,
              });
            }
            // Navigate to next screen
            navigation.navigate('Contract');
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>
            Continue
          </Text>
          <ArrowRight size={20} color={COLORS.background} style={{ marginLeft: 8 }} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// Screen 3: The Contract (Setup)
function ContractScreen({ navigation }: any) {
  const { state, updateState } = useContext(AppContext);
  const [dailyLimit, setDailyLimit] = useState(state.dailyLimit.toString());
  const [selectedPersonality, setSelectedPersonality] = useState<'guardian' | 'roaster'>(state.personality);

  const handleActivate = () => {
    updateState({
      dailyLimit: parseInt(dailyLimit) || 2000,
      personality: selectedPersonality,
    });
    navigation.navigate('MainTabs');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.contractContainer} contentContainerStyle={styles.contractContent}>
        <Text style={styles.contractTitle}>Set Ground Rules</Text>
        
        {/* Card 1: Daily Limit */}
        <View style={styles.contractCard}>
          <Text style={styles.contractCardLabel}>Daily Safe Spend Limit</Text>
          <View style={styles.limitInputContainer}>
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              style={styles.limitInput}
              value={dailyLimit}
              onChangeText={setDailyLimit}
              keyboardType="numeric"
              placeholder="2,000"
              placeholderTextColor={COLORS.grey}
            />
          </View>
          <Text style={styles.contractMicroCopy}>We'll nudge you if you cross this.</Text>
        </View>

        {/* Card 2: Personality Selection */}
        <View style={styles.contractCard}>
          <Text style={styles.contractCardLabel}>Select Referee Personality</Text>
          <View style={styles.personalityContainer}>
            <TouchableOpacity
              style={[
                styles.personalityOption,
                selectedPersonality === 'guardian' && styles.personalityOptionSelected,
              ]}
              onPress={() => setSelectedPersonality('guardian')}
              activeOpacity={0.7}
            >
              <Shield size={32} color={selectedPersonality === 'guardian' ? COLORS.gold : COLORS.grey} />
              <Text style={[
                styles.personalityText,
                selectedPersonality === 'guardian' && styles.personalityTextSelected,
              ]}>
                🛡️ Guardian
              </Text>
              <Text style={styles.personalitySubtext}>Polite, Gentle</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.personalityOption,
                selectedPersonality === 'roaster' && styles.personalityOptionSelectedRoaster,
              ]}
              onPress={() => setSelectedPersonality('roaster')}
              activeOpacity={0.7}
            >
              <Skull size={32} color={selectedPersonality === 'roaster' ? COLORS.alertRed : COLORS.grey} />
              <Text style={[
                styles.personalityText,
                selectedPersonality === 'roaster' && styles.personalityTextSelectedRoaster,
              ]}>
                💀 Roaster
              </Text>
              <Text style={styles.personalitySubtext}>Savage, Gen Z slang</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleActivate}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Activate</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// Home Screen (Main Menu)
function HomeScreen({ navigation }: any) {
  const { state } = useContext(AppContext);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.homeContainer} contentContainerStyle={styles.homeContent}>
        {/* Header */}
        <View style={styles.homeHeader}>
          <Text style={styles.homeWelcomeText}>Welcome back!</Text>
          <View style={styles.homePersonalityBadge}>
            <Text style={styles.homePersonalityText}>
              {state.personality === 'roaster' ? '💀 Roaster' : '🛡️ Guardian'}
            </Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.homeStatsContainer}>
          <View style={[styles.homeStatCard, styles.homeStatCardGreen]}>
            <TrendingUp size={24} color={COLORS.successGreen} />
            <Text style={styles.homeStatValue}>{state.saves}</Text>
            <Text style={styles.homeStatLabel}>Saves</Text>
            <Text style={styles.homeStatAmount}>₹{state.saves * 3500}</Text>
          </View>
          <View style={[styles.homeStatCard, styles.homeStatCardRed]}>
            <AlertCircle size={24} color={COLORS.alertRed} />
            <Text style={styles.homeStatValue}>{state.fouls}</Text>
            <Text style={styles.homeStatLabel}>Fouls</Text>
            <Text style={styles.homeStatAmount}>₹{state.fouls * 350} Tax</Text>
          </View>
          <View style={[styles.homeStatCard, styles.homeStatCardGold]}>
            <Coins size={24} color={COLORS.gold} />
            <Text style={styles.homeStatValue}>{state.goldEarned}mg</Text>
            <Text style={styles.homeStatLabel}>Gold</Text>
            <Text style={styles.homeStatAmount}>Earned</Text>
          </View>
        </View>

        {/* Main Actions */}
        <View style={styles.homeActionsContainer}>
          <Text style={styles.simulateInstruction}>Try spending more than ₹{(state?.dailyLimit || 2000).toLocaleString()}</Text>
          <TouchableOpacity
            style={styles.simulateButton}
            onPress={() => navigation.navigate('TriggerOverlay')}
            activeOpacity={0.8}
          >
            <ShoppingBag size={22} color={COLORS.white} />
            <Text style={styles.simulateButtonText}>Simulate Purchase (PhonePe)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeSecondaryButton}
            onPress={() => navigation.navigate('RefereeAITab')}
            activeOpacity={0.8}
          >
            <Text style={styles.homeSecondaryButtonText}>🤖 View AI Coach</Text>
            <ArrowRight size={20} color={COLORS.gold} />
          </TouchableOpacity>
        </View>

        {/* Recent Activity (Optional) */}
        <View style={styles.homeRecentContainer}>
          <Text style={styles.homeRecentTitle}>Quick Info</Text>
          <View style={styles.homeRecentCard}>
            <Text style={styles.homeRecentText}>
              Daily Limit: ₹{state.dailyLimit.toLocaleString()}
            </Text>
            <Text style={styles.homeRecentText}>
              Your referee is set to {state.personality === 'roaster' ? 'Roaster' : 'Guardian'} mode
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// Screen 3: The Overlay (Enhanced)
function TriggerOverlayScreen({ navigation, route }: any) {
  const { state, updateState } = useContext(AppContext);
  const [amount, setAmount] = useState('');
  const [showFoulPlayModal, setShowFoulPlayModal] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const modalScale = useRef(new Animated.Value(0)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(1)).current;
  const foulTextScale = useRef(new Animated.Value(0.8)).current;
  const foulTextShake = useRef(new Animated.Value(0)).current;
  const cardIconScale = useRef(new Animated.Value(0.5)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;

  // Check if we're coming from Unlock screen to complete payment
  useEffect(() => {
    if (route.params?.completePayment) {
      const paymentAmount = route.params?.amount || '3850';
      setAmount(paymentAmount);
      setPaymentCompleted(true);
      // Auto-complete payment after a brief moment
      setTimeout(() => {
        handleCompletePayment(paymentAmount);
      }, 500);
    }
  }, [route.params]);

  const handlePay = () => {
    const amountNum = parseFloat(amount.replace(/[₹,]/g, '')) || 0;
    if (amountNum > (state?.dailyLimit || 2000)) {
      // Show modal with animations
      setShowFoulPlayModal(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      
      // Modal entrance animation
      Animated.parallel([
        Animated.spring(modalScale, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(modalOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Red flash animation
      const flashSequence = Animated.sequence([
        Animated.timing(flashAnim, {
          toValue: 0.3,
          duration: 100,
          useNativeDriver: false,
        }),
        Animated.timing(flashAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: false,
        }),
        Animated.timing(flashAnim, {
          toValue: 0.3,
          duration: 100,
          useNativeDriver: false,
        }),
        Animated.timing(flashAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }),
      ]);
      flashSequence.start();

      // FOUL PLAY text animation
      Animated.parallel([
        Animated.spring(foulTextScale, {
          toValue: 1,
          tension: 50,
          friction: 5,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(foulTextShake, {
            toValue: -10,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(foulTextShake, {
            toValue: 10,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(foulTextShake, {
            toValue: 0,
            duration: 50,
            useNativeDriver: true,
          }),
        ]),
      ]).start();

      // Card icon animation
      Animated.spring(cardIconScale, {
        toValue: 1,
        tension: 40,
        friction: 6,
        useNativeDriver: true,
      }).start();
    } else {
      // Amount is within limit, proceed normally
      alert('Transaction successful!');
    }
  };

  const handleModalAction = (action: 'freeze' | 'negotiate') => {
    // Close modal
    Animated.parallel([
      Animated.timing(modalScale, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(modalOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowFoulPlayModal(false);
      if (action === 'freeze') {
        navigation.navigate('FreezeScreen');
      } else {
        navigation.navigate('ChatScreen');
      }
    });
  };

  const handleCompletePayment = async (paymentAmount: string) => {
    const amountNum = parseFloat(paymentAmount.replace(/[₹,]/g, '')) || 0;
    const originalAmount = 3500; // Original purchase amount
    const taxAmount = 350; // Tax paid
    const transactionId = `TXN${Date.now().toString().slice(-8)}`;
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowPaymentSuccess(true);
    
    // Success animation
    Animated.parallel([
      Animated.spring(successScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(successOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Update app state with transaction data
    if (updateState) {
      // Increment fouls (over-limit transaction)
      // Add tax to totalTaxPaid
      // Add gold earned from tax (350 / 100 = 3.5mg, but we'll use a simpler calculation)
      updateState({
        fouls: (state?.fouls || 0) + 1,
        totalTaxPaid: (state?.totalTaxPaid || 0) + taxAmount,
        goldEarned: (state?.goldEarned || 0) + (taxAmount / 100), // 1mg gold per ₹100 tax
      });

      // Add transaction to database
      await TransactionsDB.add({
        id: transactionId,
        amount: originalAmount,
        merchant: 'Amazon',
        timestamp: Date.now(),
        status: 'paid',
        tax: taxAmount,
      });
    }

    // Navigate to success screen after 2 seconds
    setTimeout(() => {
      navigation.navigate('PaymentSuccess', { 
        amount: paymentAmount,
        transactionId: transactionId,
      });
    }, 2000);
  };

  const flashColor = flashAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255, 0, 0, 0.8)', 'rgba(42, 0, 0, 0.3)'],
  });

  const overLimit = parseFloat(amount.replace(/[₹,]/g, '')) || 0 - (state?.dailyLimit || 2000);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* PhonePe Interface */}
      <View style={styles.phonepeContainer} pointerEvents={showFoulPlayModal ? 'none' : 'auto'}>
        <View style={styles.phonepeHeader}>
          <View style={styles.phonepeHeaderTop}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <ArrowRight size={24} color={COLORS.white} style={{ transform: [{ rotate: '180deg' }] }} />
            </TouchableOpacity>
            <Text style={styles.phonepeTitle}>PhonePe</Text>
            <View style={{ width: 24 }} />
          </View>
        </View>

        <View style={styles.phonepeContent}>
          {!showPaymentSuccess ? (
            <>
              <View style={styles.phonepeBalanceCard}>
                <Text style={styles.phonepeBalanceLabel}>Available Balance</Text>
                <Text style={styles.phonepeBalanceAmount}>₹12,450.00</Text>
              </View>

              <View style={styles.phonepePaymentCard}>
                <Text style={styles.phonepePaymentLabel}>
                  {paymentCompleted ? 'Payment Amount' : 'Enter Amount'}
                </Text>
                <View style={styles.phonepeAmountInput}>
                  <Text style={styles.phonepeCurrency}>₹</Text>
                  <TextInput
                    style={styles.phonepeAmountText}
                    value={amount}
                    onChangeText={(text) => {
                      setAmount(text);
                      // Check if amount exceeds daily limit and navigate to chat
                      const amountNum = parseFloat(text.replace(/[₹,]/g, '')) || 0;
                      const dailyLimit = state?.dailyLimit || 2000;
                      if (amountNum > dailyLimit && text.length > 0) {
                        // Navigate to chat screen after a brief delay
                        setTimeout(() => {
                          navigation.navigate('Chat', { amount: amountNum });
                        }, 500);
                      }
                    }}
                    placeholder="0"
                    placeholderTextColor={COLORS.greyLight}
                    keyboardType="numeric"
                    autoFocus={!paymentCompleted}
                    editable={!paymentCompleted}
                  />
                </View>
                <Text style={styles.phonepePaymentHint}>
                  {paymentCompleted ? 'Ready to complete payment' : 'Pay to Merchant'}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.phonepePayButton, 
                  (!amount && !paymentCompleted) && styles.phonepePayButtonDisabled
                ]}
                onPress={() => {
                  if (paymentCompleted) {
                    handleCompletePayment(amount);
                  } else {
                    handlePay();
                  }
                }}
                activeOpacity={0.8}
                disabled={!amount && !paymentCompleted}
              >
                <Text style={styles.phonepePayButtonText}>
                  {paymentCompleted ? 'Complete Payment' : `Pay ₹${amount || '0'}`}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Animated.View
              style={[
                styles.phonepeSuccessContainer,
                {
                  opacity: successOpacity,
                  transform: [{ scale: successScale }],
                },
              ]}
            >
              <CheckCircle size={80} color={COLORS.successGreen} />
              <Text style={styles.phonepeSuccessTitle}>Payment Successful!</Text>
              <Text style={styles.phonepeSuccessAmount}>₹{parseFloat(amount.replace(/[₹,]/g, '') || '0').toLocaleString()}</Text>
              <Text style={styles.phonepeSuccessSubtext}>Processing...</Text>
            </Animated.View>
          )}
        </View>
      </View>

      {/* Blurred Background Overlay when modal is shown */}
      {showFoulPlayModal && (
        <>
          <Animated.View
            style={[
              styles.modalBackdrop,
              {
                opacity: modalOpacity,
              },
            ]}
            pointerEvents="auto"
          >
            <BlurView intensity={80} style={StyleSheet.absoluteFill} />
            <Animated.View
              style={[
                styles.modalFlashOverlay,
                {
                  backgroundColor: flashColor,
                },
              ]}
            />
          </Animated.View>

          {/* Foul Play Modal */}
          <Animated.View
            style={[
              styles.foulPlayModal,
              {
                opacity: modalOpacity,
                transform: [{ scale: modalScale }],
              },
            ]}
          >
            <View style={styles.foulPlayModalContent}>
              {/* Red Card Icon */}
              <Animated.View
                style={{
                  transform: [{ scale: cardIconScale }],
                }}
              >
                <View style={styles.alertCardContainer}>
                  <CreditCard size={80} color={COLORS.alertRed} />
                </View>
              </Animated.View>

              {/* FOUL PLAY! Text */}
              <Animated.View
                style={{
                  transform: [
                    { scale: foulTextScale },
                    { translateX: foulTextShake },
                  ],
                }}
              >
                <Text style={styles.foulPlayTitle}>FOUL PLAY!</Text>
              </Animated.View>

              <Text style={styles.foulPlaySubtitle}>
                Limit: ₹{(state?.dailyLimit || 2000).toLocaleString()} | Bill: ₹{parseFloat(amount.replace(/[₹,]/g, '')) || 0}
              </Text>
              <Text style={styles.foulPlayMessage}>
                You are ₹{Math.max(0, overLimit).toLocaleString()} over limit
              </Text>

              {/* Action Buttons */}
              <View style={styles.foulPlayButtons}>
                <TouchableOpacity
                  style={[styles.foulPlayButton, styles.freezeButton]}
                  onPress={() => handleModalAction('freeze')}
                  activeOpacity={0.8}
                >
                  <Snowflake size={20} color={COLORS.safeBlue} />
                  <Text style={[styles.foulPlayButtonText, { color: COLORS.safeBlue }]}>
                    Freeze (Earn Gold)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.foulPlayButton, styles.negotiateButton]}
                  onPress={() => handleModalAction('negotiate')}
                  activeOpacity={0.8}
                >
                  <MessageCircle size={20} color={COLORS.alertRed} />
                  <Text style={[styles.foulPlayButtonText, { color: COLORS.alertRed }]}>
                    Negotiate
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </>
      )}
    </View>
  );
}

// Screen 4: The Whistle (Red Card Intervention Overlay - Enhanced with Flash)
function AlertScreen({ navigation }: any) {
  const { state } = useContext(AppContext);
  const flashAnim = useRef(new Animated.Value(1)).current;
  const foulTextScale = useRef(new Animated.Value(0.8)).current;
  const foulTextShake = useRef(new Animated.Value(0)).current;
  const cardIconScale = useRef(new Animated.Value(0.5)).current;
  const cardIconRotate = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Heavy haptic feedback for urgency
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    // Red screen flash animation (3 flashes)
    const flashSequence = Animated.sequence([
      Animated.timing(flashAnim, {
        toValue: 0.3,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(flashAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(flashAnim, {
        toValue: 0.3,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(flashAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(flashAnim, {
        toValue: 0.5,
        duration: 150,
        useNativeDriver: false,
      }),
      Animated.timing(flashAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }),
    ]);

    // FOUL PLAY text animation - dramatic entrance
    const foulTextAnimation = Animated.parallel([
      Animated.spring(foulTextScale, {
        toValue: 1,
        tension: 50,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(foulTextShake, {
          toValue: -10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(foulTextShake, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(foulTextShake, {
          toValue: -5,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(foulTextShake, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]),
    ]);

    // Red card icon animation - 3D pop effect
    const cardAnimation = Animated.parallel([
      Animated.spring(cardIconScale, {
        toValue: 1,
        tension: 40,
        friction: 6,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(cardIconRotate, {
          toValue: -15,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(cardIconRotate, {
          toValue: 15,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(cardIconRotate, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
    ]);

    // Content fade in
    Animated.timing(contentOpacity, {
      toValue: 1,
      duration: 400,
      delay: 300,
      useNativeDriver: true,
    }).start();

    // Start all animations
    flashSequence.start();
    foulTextAnimation.start();
    cardAnimation.start();

    // Continuous pulse for urgency
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(foulTextScale, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(foulTextScale, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => {
      pulseAnimation.stop();
    };
  }, []);

  const flashColor = flashAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255, 0, 0, 1)', 'rgba(42, 0, 0, 1)'],
  });

  const cardRotation = cardIconRotate.interpolate({
    inputRange: [-15, 0, 15],
    outputRange: ['-15deg', '0deg', '15deg'],
  });

  const overLimit = 3500 - state.dailyLimit;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {/* Red Flash Overlay */}
      <Animated.View
        style={[
          styles.alertFlashOverlay,
          {
            backgroundColor: flashColor,
          },
        ]}
      />
      
      {/* Main Content */}
      <LinearGradient
        colors={['#8B0000', COLORS.darkRed, '#1A0000', COLORS.background]}
        style={styles.container}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      >
        <Animated.View
          style={[
            styles.alertContent,
            {
              opacity: contentOpacity,
            },
          ]}
        >
          {/* Red Card Icon with 3D Effect */}
          <Animated.View
            style={{
              transform: [
                { scale: cardIconScale },
                { rotate: cardRotation },
              ],
            }}
          >
            <View style={styles.alertCardContainer}>
              <CreditCard size={120} color={COLORS.alertRed} style={styles.alertIcon} />
              <View style={styles.alertCardShadow} />
            </View>
          </Animated.View>

          {/* FOUL PLAY! Text with Shake */}
          <Animated.View
            style={{
              transform: [
                { scale: foulTextScale },
                { translateX: foulTextShake },
              ],
            }}
          >
            <Text style={styles.foulText}>FOUL PLAY!</Text>
            <View style={styles.foulTextUnderline} />
          </Animated.View>

          {/* Alert Data */}
          <View style={styles.alertDataContainer}>
            <View style={styles.alertDataRow}>
              <Text style={styles.alertLabel}>Daily Limit:</Text>
              <Text style={styles.alertValue}>₹{state.dailyLimit.toLocaleString()}</Text>
            </View>
            <View style={styles.alertDataRow}>
              <Text style={styles.alertLabel}>Transaction:</Text>
              <Text style={styles.alertValueRed}>₹3,500</Text>
            </View>
            <View style={styles.alertOverflowRow}>
              <Text style={styles.alertOverflowText}>
                ⚠️ You are ₹{overLimit.toLocaleString()} over limit!
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.alertButtonsContainer}>
            <TouchableOpacity
              style={[styles.alertButton, styles.freezeButtonOutline]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                navigation.navigate('FreezeScreen');
              }}
              activeOpacity={0.8}
            >
              <Snowflake size={24} color={COLORS.safeBlue} />
              <Text style={[styles.alertButtonText, { color: COLORS.safeBlue }]}>
                ❄️ Freeze (Earn Gold)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.alertButton, styles.negotiateButtonFill]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                navigation.navigate('ChatScreen');
              }}
              activeOpacity={0.8}
            >
              <MessageCircle size={24} color={COLORS.white} />
              <Text style={[styles.alertButtonText, { color: COLORS.white }]}>
                💬 Negotiate
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

// Screen 5: The Chat (Complete Redesign - WhatsApp Dark Mode Style with OpenAI)
function ChatScreen({ navigation, route }: any) {
  const { state } = useContext(AppContext);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const transactionAmount = route.params?.amount || 3500;
  const dailyLimit = state?.dailyLimit || 2000;
  
  const [messages, setMessages] = useState<Array<{ 
    id: number; 
    text: string; 
    isAI: boolean; 
    isTax?: boolean;
    isEmergency?: boolean;
    empathyLevel?: 'low' | 'medium' | 'high';
  }>>([
    {
      id: 1,
      text: state?.personality === 'roaster'
        ? `Hey! You're trying to spend ₹${transactionAmount.toLocaleString()} but your limit is ₹${dailyLimit.toLocaleString()}. That's ₹${(transactionAmount - dailyLimit).toLocaleString()} over! 🚨 What's going on?`
        : `I noticed you're trying to spend ₹${transactionAmount.toLocaleString()}, which is ₹${(transactionAmount - dailyLimit).toLocaleString()} over your daily limit of ₹${dailyLimit.toLocaleString()}. Can you tell me why you need this purchase?`,
      isAI: true,
    },
  ]);

  const [conversationHistory, setConversationHistory] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: state?.personality === 'roaster'
        ? `Hey! You're trying to spend ₹${transactionAmount.toLocaleString()} but your limit is ₹${dailyLimit.toLocaleString()}. That's ₹${(transactionAmount - dailyLimit).toLocaleString()} over! 🚨 What's going on?`
        : `I noticed you're trying to spend ₹${transactionAmount.toLocaleString()}, which is ₹${(transactionAmount - dailyLimit).toLocaleString()} over your daily limit of ₹${dailyLimit.toLocaleString()}. Can you tell me why you need this purchase?`,
    },
  ]);

  // Keyboard listeners for floating input
  useEffect(() => {
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom when messages change
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputText.trim() || isSending) return;
    
    const userMessage = inputText.trim();
    setInputText('');
    setIsSending(true);

    // Add user message
    const userMsg = {
      id: messages.length + 1,
      text: userMessage,
      isAI: false,
    };
    setMessages((prev) => [...prev, userMsg]);
    
    // Update conversation history
    const newHistory: ChatMessage[] = [
      ...conversationHistory,
      { role: 'user', content: userMessage },
    ];
    setConversationHistory(newHistory);

    // Show typing indicator
    setIsTyping(true);

    try {
      // Call Gemini service
      const response = await geminiService.chat(
        newHistory,
        state?.personality || 'roaster',
        transactionAmount,
        dailyLimit
      );

      // Hide typing indicator
      setIsTyping(false);

      // Add AI response
      const aiMsg = {
        id: messages.length + 2,
        text: response.message,
        isAI: true,
        isTax: response.requiresTax,
        isEmergency: response.isEmergency,
        empathyLevel: response.empathyLevel,
      };
      setMessages((prev) => [...prev, aiMsg]);

      // Update conversation history
      setConversationHistory([
        ...newHistory,
        { role: 'assistant', content: response.message },
      ]);

      // Navigate to tax deal if tax is required
      if (response.requiresTax && response.taxAmount) {
        setTimeout(() => {
          navigation.navigate('TaxDeal', { 
            amount: transactionAmount,
            taxAmount: response.taxAmount,
          });
        }, 2000);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setIsTyping(false);
      
      // Fallback response
      const fallbackMsg = {
        id: messages.length + 2,
        text: state?.personality === 'roaster'
          ? "Oops, something went wrong. But hey, rules are rules! Pay the Impulse Tax (10%) and we're good."
          : "I'm having trouble processing that. Would you like to pay a small tax (10%) to proceed?",
        isAI: true,
        isTax: true,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      
      setTimeout(() => {
        navigation.navigate('TaxDeal', { 
          amount: transactionAmount,
          taxAmount: Math.round(transactionAmount * 0.1),
        });
      }, 2000);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.chatHeader}>
        <View style={styles.chatHeaderLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.chatBackButton}>
            <ArrowRight size={20} color={COLORS.white} style={{ transform: [{ rotate: '180deg' }] }} />
          </TouchableOpacity>
          <View>
            <Text style={styles.chatHeaderText}>
              {state?.personality === 'roaster' ? 'Referee 💀' : 'Referee 🛡️'}
            </Text>
            <Text style={styles.chatStatusText}>
              {isTyping ? 'Typing...' : state?.personality === 'roaster' ? 'Judging you...' : 'Helping you...'}
            </Text>
          </View>
        </View>
      </View>
      <ScrollView
        ref={scrollViewRef}
        style={styles.chatContainer}
        contentContainerStyle={[styles.chatContent, { paddingBottom: keyboardHeight > 0 ? keyboardHeight + 80 : 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.chatBubble,
              msg.isAI ? styles.chatBubbleAI : styles.chatBubbleUser,
              msg.isTax && styles.chatBubbleTax,
              msg.isEmergency && styles.chatBubbleEmergency,
            ]}
          >
            {msg.isAI && (
              <View style={styles.chatAvatar}>
                <Text style={styles.chatAvatarText}>
                  {state?.personality === 'roaster' ? '💀' : '🛡️'}
                </Text>
              </View>
            )}
            <View style={styles.chatBubbleContent}>
              <Text style={[styles.chatText, msg.isAI ? styles.chatTextAI : styles.chatTextUser]}>
                {msg.text}
              </Text>
              {msg.isEmergency && (
                <View style={styles.emergencyBadge}>
                  <Text style={styles.emergencyBadgeText}>⚠️ Emergency</Text>
                </View>
              )}
            </View>
          </View>
        ))}
        {isTyping && (
          <View style={[styles.chatBubble, styles.chatBubbleAI, styles.typingIndicator]}>
            <View style={styles.chatAvatar}>
              <Text style={styles.chatAvatarText}>
                {state?.personality === 'roaster' ? '💀' : '🛡️'}
              </Text>
            </View>
            <View style={styles.typingDots}>
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
            </View>
          </View>
        )}
      </ScrollView>
      {/* Floating Input Container */}
      <Animated.View 
        style={[
          styles.chatInputContainerFloating,
          {
            bottom: keyboardHeight > 0 ? keyboardHeight : 0,
          }
        ]}
      >
        <View style={styles.chatInputContainer}>
          <TextInput
            style={styles.chatInput}
            value={inputText}
            onChangeText={(text) => {
              setInputText(text);
            }}
            placeholder="Type a message..."
            placeholderTextColor="rgba(255, 255, 255, 0.6)"
            multiline
            editable={!isSending}
            onSubmitEditing={handleSend}
            returnKeyType="send"
            blurOnSubmit={false}
            textAlignVertical="center"
            selectionColor={COLORS.white}
            underlineColorAndroid="transparent"
          />
          <TouchableOpacity 
            style={[styles.sendButton, isSending && styles.sendButtonDisabled]} 
            onPress={handleSend} 
            activeOpacity={0.7}
            disabled={isSending || !inputText.trim()}
          >
            {isSending ? (
              <Activity size={20} color={COLORS.white} />
            ) : (
              <MessageCircle size={20} color={COLORS.white} />
            )}
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

// Screen 6: The Tax Deal (NEW)
function TaxDealScreen({ navigation, route }: any) {
  const taxAmount = route.params?.taxAmount || 350;
  const transactionAmount = route.params?.amount || 3500;
  const [sliderProgress, setSliderProgress] = useState(0);
  const sliderProgressRef = useRef(0);
  const sliderStartX = useRef(0);
  const sliderTrackRef = useRef<any>(null);
  const [sliderTrackWidth, setSliderTrackWidth] = useState(width - 80);
  const sliderAnimatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Measure slider track width on mount
    if (sliderTrackRef.current) {
      sliderTrackRef.current.measure((x: number, y: number, w: number) => {
        setSliderTrackWidth(w || width - 80);
      });
    }
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const touchX = evt.nativeEvent.locationX;
        sliderStartX.current = touchX - sliderTrackWidth * sliderProgressRef.current;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
      onPanResponderMove: (evt, gestureState) => {
        const currentX = sliderStartX.current + gestureState.dx;
        const newProgress = Math.max(0, Math.min(1, currentX / sliderTrackWidth));
        sliderProgressRef.current = newProgress;
        setSliderProgress(newProgress);
        // Use setValue for immediate update without animation
        sliderAnimatedValue.setValue(newProgress);
        
        // Haptic feedback at milestones (only trigger once per milestone)
        const progressPercent = Math.floor(newProgress * 100);
        if (progressPercent === 30 || progressPercent === 60 || progressPercent === 80) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        const finalProgress = sliderProgressRef.current;
        // Lower threshold to 80% for easier completion
        if (finalProgress >= 0.8) {
          // Complete the slide with animation
          Animated.spring(sliderAnimatedValue, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: false,
          }).start(() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setSliderProgress(1);
            sliderProgressRef.current = 1;
            setTimeout(() => {
              navigation.navigate('Unlock');
            }, 300);
          });
        } else {
          // Reset slider with animation
          Animated.spring(sliderAnimatedValue, {
            toValue: 0,
            tension: 50,
            friction: 7,
            useNativeDriver: false,
          }).start(() => {
            setSliderProgress(0);
            sliderProgressRef.current = 0;
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          });
        }
      },
    })
  ).current;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.taxContainer} contentContainerStyle={styles.taxContent}>
        <Text style={styles.taxTitle}>The Penalty Box</Text>
        <View style={styles.taxCard}>
          <View style={styles.taxItemRow}>
            <Text style={styles.taxItemLabel}>Purchase Amount</Text>
            <Text style={styles.taxItemValue}>₹{transactionAmount.toLocaleString()}</Text>
          </View>
          <View style={styles.taxItemRow}>
            <Text style={styles.taxItemLabel}>10% Jar Tax</Text>
            <Text style={[styles.taxItemValue, styles.taxHighlight]}>+₹{taxAmount.toLocaleString()}</Text>
          </View>
          <View style={styles.taxDivider} />
          <View style={styles.taxItemRow}>
            <Text style={styles.taxTotalLabel}>Total</Text>
            <Text style={styles.taxTotalValue}>₹{(transactionAmount + taxAmount).toLocaleString()}</Text>
          </View>
        </View>
      </ScrollView>
      <View style={styles.sliderContainer}>
        <Text style={styles.sliderLabel}>Slide to Pay Tax & Unlock</Text>
        <View 
          ref={sliderTrackRef}
          style={styles.sliderTrack} 
          {...panResponder.panHandlers}
          onLayout={(event) => {
            const { width: trackWidth } = event.nativeEvent.layout;
            if (trackWidth > 0) {
              setSliderTrackWidth(trackWidth);
            }
          }}
        >
          <Animated.View
            style={[
              styles.sliderFill,
              {
                width: sliderAnimatedValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, sliderTrackWidth],
                }),
              },
            ]}
          />
          <Animated.View
            style={[
              styles.sliderThumb,
              {
                transform: [
                  {
                    translateX: sliderAnimatedValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, sliderTrackWidth],
                    }),
                  },
                ],
              },
            ]}
          >
            <Coins size={24} color={COLORS.gold} />
          </Animated.View>
        </View>
        {sliderProgress >= 0.8 && (
          <Text style={styles.sliderCompleteText}>✓ Release to complete</Text>
        )}
      </View>
    </View>
  );
}

// Screen 7: The Unlock (NEW)
function UnlockScreen({ navigation }: any) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.unlockContent}>
        <Animated.View
          style={[
            styles.unlockIconContainer,
            {
              transform: [{ scale: scaleAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          <CheckCircle size={120} color={COLORS.gold} />
        </Animated.View>
        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={styles.unlockTitle}>Transaction Unlocked</Text>
          <Text style={styles.unlockSubtitle}>Payment approved. Tax collected.</Text>
          <View style={styles.unlockNotification}>
            <View style={styles.unlockNotificationIcon}>
              <Coins size={20} color={COLORS.gold} />
            </View>
            <Text style={styles.unlockNotificationText}>
              ₹350 auto-invested in Digital Gold via Jar app
            </Text>
          </View>
        </Animated.View>
        <Animated.View style={[{ width: '100%' }, { opacity: fadeAnim }]}>
          <TouchableOpacity
            style={styles.unlockButton}
            onPress={() => {
              // Navigate back to PhonePe with payment completion state
              navigation.navigate('TriggerOverlay', { 
                completePayment: true, 
                amount: '3850' // Total amount including tax
              });
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.unlockButtonText}>Complete Payment</Text>
            <ArrowRight size={20} color={COLORS.white} style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

// Payment Success Screen
function PaymentSuccessScreen({ navigation, route }: any) {
  const { amount, transactionId } = route.params || { amount: '0', transactionId: '' };
  const { state, updateState } = useContext(AppContext);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Checkmark animation
    setTimeout(() => {
      Animated.spring(checkmarkScale, {
        toValue: 1,
        tension: 50,
        friction: 5,
        useNativeDriver: true,
      }).start();
    }, 300);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#5F259F', '#7B3FA3']}
        style={styles.paymentSuccessGradient}
      >
        <ScrollView 
          style={styles.paymentSuccessScroll}
          contentContainerStyle={styles.paymentSuccessContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.paymentSuccessIconContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <Animated.View
              style={{
                transform: [{ scale: checkmarkScale }],
              }}
            >
              <CheckCircle size={120} color={COLORS.white} strokeWidth={3} />
            </Animated.View>
          </Animated.View>

          <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
            <Text style={styles.paymentSuccessTitle}>Payment Successful!</Text>
            <Text style={styles.paymentSuccessAmount}>
              ₹{parseFloat(amount.replace(/[₹,]/g, '') || '0').toLocaleString()}
            </Text>
            <Text style={styles.paymentSuccessSubtext}>
              Your payment has been processed successfully
            </Text>
          </Animated.View>

          <View style={styles.paymentSuccessDetails}>
            <View style={styles.paymentSuccessDetailRow}>
              <Text style={styles.paymentSuccessDetailLabel}>Transaction ID</Text>
              <Text style={styles.paymentSuccessDetailValue}>
                {transactionId || `TXN${Date.now().toString().slice(-8)}`}
              </Text>
            </View>
            <View style={styles.paymentSuccessDetailRow}>
              <Text style={styles.paymentSuccessDetailLabel}>Time</Text>
              <Text style={styles.paymentSuccessDetailValue}>
                {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <View style={styles.paymentSuccessDetailRow}>
              <Text style={styles.paymentSuccessDetailLabel}>Status</Text>
              <View style={styles.paymentSuccessStatusBadge}>
                <CheckCircle size={16} color={COLORS.successGreen} />
                <Text style={styles.paymentSuccessStatusText}>Completed</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Fixed Button at Bottom */}
        <View style={styles.paymentSuccessButtonContainer}>
          <Animated.View style={[{ width: '100%' }, { opacity: fadeAnim }]}>
            <TouchableOpacity
              style={styles.paymentSuccessButton}
              onPress={() => {
                console.log('✅ PaymentSuccess: Done button pressed');
                console.log('📍 PaymentSuccess: Current route name:', navigation.getState()?.routes[navigation.getState()?.index || 0]?.name);
                
                // Try multiple navigation methods
                const navigateToHome = () => {
                  try {
                    // Method 1: Direct navigation (should work since MainTabs is in same stack)
                    console.log('🔄 PaymentSuccess: Attempting direct navigation to MainTabs...');
                    navigation.navigate('MainTabs');
                    console.log('✅ PaymentSuccess: Direct navigation called');
                    
                    // Method 2: Reset navigation stack to MainTabs
                    setTimeout(() => {
                      console.log('🔄 PaymentSuccess: Resetting navigation stack...');
                      navigation.reset({
                        index: 0,
                        routes: [{ name: 'MainTabs' }],
                      });
                      console.log('✅ PaymentSuccess: Navigation stack reset');
                    }, 50);
                  } catch (error) {
                    console.error('❌ PaymentSuccess: Navigation error:', error);
                    
                    // Fallback: Use getParent
                    try {
                      const parentNav = navigation.getParent();
                      if (parentNav) {
                        console.log('🔄 PaymentSuccess: Using parent navigation...');
                        parentNav.navigate('MainTabs');
                        console.log('✅ PaymentSuccess: Parent navigation called');
                      } else {
                        console.error('❌ PaymentSuccess: No parent navigation available');
                        // Last resort: goBack multiple times
                        console.log('🔄 PaymentSuccess: Attempting to go back...');
                        let backCount = 0;
                        const goBackRecursive = () => {
                          if (backCount < 10 && navigation.canGoBack()) {
                            navigation.goBack();
                            backCount++;
                            setTimeout(goBackRecursive, 50);
                          } else {
                            console.log('✅ PaymentSuccess: Finished going back');
                          }
                        };
                        goBackRecursive();
                      }
                    } catch (fallbackError) {
                      console.error('❌ PaymentSuccess: Fallback navigation error:', fallbackError);
                    }
                  }
                };
                
                navigateToHome();
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.paymentSuccessButtonText}>Done</Text>
              <ArrowRight size={20} color="#5F259F" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </Animated.View>
        </View>
      </LinearGradient>
    </View>
  );
}

// Screen 8: The Ice Vault (Completely Rebuilt)
function FreezeScreen({ navigation }: any) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [timeLeft, setTimeLeft] = useState({ hours: 23, minutes: 59, seconds: 45 });
  const [showToast, setShowToast] = useState(true);
  const frostParticles = useRef(
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: useRef(new Animated.Value(Math.random() * width)).current,
      y: useRef(new Animated.Value(-20)).current,
      opacity: useRef(new Animated.Value(Math.random() * 0.5 + 0.3)).current,
    }))
  ).current;

  useEffect(() => {
    // Pulse animation
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    // Frost particles animation
    frostParticles.forEach((particle) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(particle.y, {
            toValue: height + 20,
            duration: 3000 + Math.random() * 2000,
            useNativeDriver: true,
          }),
          Animated.timing(particle.y, {
            toValue: -20,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });

    // Countdown timer
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        if (seconds > 0) {
          seconds--;
        } else if (minutes > 0) {
          minutes--;
          seconds = 59;
        } else if (hours > 0) {
          hours--;
          minutes = 59;
          seconds = 59;
        }
        return { hours, minutes, seconds };
      });
    }, 1000);

    // Hide toast after 3 seconds
    const toastTimer = setTimeout(() => setShowToast(false), 3000);

    return () => {
      pulse.stop();
      clearInterval(timer);
      clearTimeout(toastTimer);
    };
  }, []);

  const formatTime = (num: number) => num.toString().padStart(2, '0');

  return (
    <LinearGradient
      colors={['#001a33', '#000d1a', COLORS.background]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <StatusBar style="light" />
      {showToast && (
        <View style={styles.toastContainer}>
          <Text style={styles.toastText}>🏆 +5mg Gold saved in Jar app for Discipline!</Text>
        </View>
      )}
      <View style={styles.freezeContent}>
        {/* Frost Particles */}
        {frostParticles.map((particle) => (
          <Animated.View
            key={particle.id}
            style={[
              styles.frostParticle,
              {
                left: particle.x,
                transform: [{ translateY: particle.y }],
                opacity: particle.opacity,
              },
            ]}
          />
        ))}
        
        {/* Ice Cube */}
        <Animated.View
          style={[
            styles.iceCube3D,
            {
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <Text style={styles.iceCubeText}>₹3,500</Text>
        </Animated.View>
        
        <Text style={styles.freezeTimer}>
          {formatTime(timeLeft.hours)}:{formatTime(timeLeft.minutes)}:{formatTime(timeLeft.seconds)}
        </Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Thaw')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Skip to Thaw (Demo)</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

// Screen 9: The Thaw (NEW)
function ThawScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.thawContent}>
        <View style={styles.meltedIceContainer}>
          <Text style={styles.meltedIceEmoji}>💧</Text>
          <Text style={styles.meltedIceText}>💧 💧</Text>
        </View>
        <Text style={styles.thawTitle}>Money Thawed</Text>
        <Text style={styles.thawSubtitle}>
          Your ₹3,500 is unlocked. The impulse has passed. What now?
        </Text>
        <View style={styles.thawCardsContainer}>
          <TouchableOpacity
            style={[styles.thawCard, styles.thawCardInvest]}
            onPress={() => navigation.getParent()?.navigate('MainTabs')}
            activeOpacity={0.8}
          >
            <TrendingUp size={32} color={COLORS.gold} />
            <Text style={styles.thawCardTitle}>Invest it</Text>
            <Text style={styles.thawCardSubtext}>Yield: 11% p.a.</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.thawCard, styles.thawCardBuy]}
            onPress={() => navigation.getParent()?.navigate('MainTabs')}
            activeOpacity={0.8}
          >
            <ShoppingBag size={32} color={COLORS.white} />
            <Text style={[styles.thawCardTitle, { color: COLORS.white }]}>I still want to buy it</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// Tab Screens
// Tab 1: Home Tab (Daily Budget & Quick Insights)
function HomeTab({ navigation }: any) {
  const { state, refreshStats } = useContext(AppContext);
  const [spentToday, setSpentToday] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);

  // Log when HomeTab is focused/mounted
  useEffect(() => {
    console.log('🏠 HomeTab: Component mounted');
    console.log('📊 HomeTab: Current state - fouls:', state?.fouls, 'totalTaxPaid:', state?.totalTaxPaid, 'goldEarned:', state?.goldEarned);
  }, []);

  // Listen for focus events (when user navigates to this tab)
  useEffect(() => {
    console.log('🏠 HomeTab: Setting up focus listener');
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('✅ HomeTab: Screen focused - User navigated to Home!');
      console.log('📊 HomeTab: Updated state - fouls:', state?.fouls, 'totalTaxPaid:', state?.totalTaxPaid, 'goldEarned:', state?.goldEarned);
      
      // Refresh stats when screen is focused
      if (refreshStats) {
        refreshStats();
      }
    });

    return unsubscribe;
  }, [navigation, state, refreshStats]);

  useEffect(() => {
    // Load transactions and calculate spent today
    const loadTransactions = async () => {
      try {
        const allTransactions = await TransactionsDB.getAll();
        setTransactions(allTransactions);
        
        // Calculate spent today (only paid transactions from today)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todaySpent = allTransactions
          .filter(t => {
            const txDate = new Date(t.timestamp);
            txDate.setHours(0, 0, 0, 0);
            return txDate.getTime() === today.getTime() && t.status === 'paid';
          })
          .reduce((sum, t) => sum + (t.amount || 0), 0);
        
        setSpentToday(todaySpent);
      } catch (error) {
        console.error('Error loading transactions:', error);
      }
    };
    
    loadTransactions();
    // Refresh stats when component mounts or when returning from payment
    if (refreshStats) {
      refreshStats();
    }
  }, [state?.fouls, state?.totalTaxPaid, state?.goldEarned]); // Reload when stats change

  // Refresh when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Refresh stats when screen is focused
      if (refreshStats) {
        refreshStats();
      }
      // Reload transactions
      const loadTransactions = async () => {
        try {
          const allTransactions = await TransactionsDB.getAll();
          setTransactions(allTransactions);
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const todaySpent = allTransactions
            .filter(t => {
              const txDate = new Date(t.timestamp);
              txDate.setHours(0, 0, 0, 0);
              return txDate.getTime() === today.getTime() && t.status === 'paid';
            })
            .reduce((sum, t) => sum + (t.amount || 0), 0);
          
          setSpentToday(todaySpent);
        } catch (error) {
          console.error('Error loading transactions:', error);
        }
      };
      loadTransactions();
    });

    return unsubscribe;
  }, [navigation, refreshStats]);
  
  if (!state) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.homeContent}>
          <Text style={styles.homeWelcomeText}>Loading...</Text>
        </View>
      </View>
    );
  }
  
  const remaining = (state.dailyLimit || 2000) - spentToday;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.homeContainer} contentContainerStyle={styles.homeContent}>
        {/* Professional Header */}
        <View style={styles.professionalHeader}>
          <View style={styles.headerLeft}>
            <View style={styles.userAvatar}>
              <User size={20} color={COLORS.white} />
            </View>
            <View>
              <Text style={styles.headerGreeting}>Welcome back!</Text>
              <Text style={styles.headerName}>Referee Mode</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerIconButton} activeOpacity={0.7}>
              <Search size={22} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIconButton} activeOpacity={0.7}>
              <Bell size={22} color={COLORS.white} />
              <View style={styles.notificationBadge} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Daily Budget Card with Purple Accent */}
        <View style={styles.budgetCard}>
          <View style={styles.budgetCardHeader}>
            <Text style={styles.budgetLabel}>Daily Budget</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <MoreVertical size={20} color={COLORS.greyLight} />
            </TouchableOpacity>
          </View>
          <Text style={styles.budgetAmount}>₹{(state.dailyLimit || 2000).toLocaleString()}</Text>
          <View style={styles.budgetProgressContainer}>
            <Text style={styles.budgetProgressText}>
              {((spentToday / (state.dailyLimit || 2000)) * 100).toFixed(0)}% used
            </Text>
            <View style={styles.budgetProgressBar}>
              <View style={[styles.budgetProgressFill, { width: `${Math.min((spentToday / (state.dailyLimit || 2000)) * 100, 100)}%` }]} />
            </View>
          </View>
          <View style={styles.budgetStats}>
            <View style={styles.budgetStatItem}>
              <View style={styles.budgetStatRow}>
                <ArrowDown size={16} color={COLORS.alertRed} />
                <Text style={styles.budgetStatLabel}>Spent</Text>
              </View>
              <Text style={[styles.budgetStatValue, { color: COLORS.alertRed }]}>₹{spentToday}</Text>
            </View>
            <View style={styles.budgetStatItem}>
              <View style={styles.budgetStatRow}>
                <ArrowUp size={16} color={COLORS.successGreen} />
                <Text style={styles.budgetStatLabel}>Remaining</Text>
              </View>
              <Text style={[styles.budgetStatValue, { color: COLORS.successGreen }]}>₹{remaining}</Text>
            </View>
          </View>
        </View>

        {/* Financial Overview Cards - 2x2 Matrix */}
        <View style={styles.overviewSection}>
          <Text style={styles.sectionTitle}>Weekly Financial Overview</Text>
          <View style={styles.overviewMatrix}>
            <View style={styles.overviewRow}>
              <View style={[styles.homeStatCard, styles.homeStatCardPurple]}>
                <View style={styles.statCardHeader}>
                  <Text style={styles.statCardTitle}>Income</Text>
                  <ArrowDown size={14} color={COLORS.alertRed} />
                </View>
                <View style={styles.statCardContent}>
                  <Text style={styles.statCardAmount}>₹2,300</Text>
                  <Text style={[styles.statCardChange, { color: COLORS.alertRed }]}>(-19%)</Text>
                </View>
              </View>
              <View style={[styles.homeStatCard, styles.homeStatCardOrange]}>
                <View style={styles.statCardHeader}>
                  <Text style={styles.statCardTitle}>Expenses</Text>
                  <ArrowUp size={14} color={COLORS.orange} />
                </View>
                <View style={styles.statCardContent}>
                  <Text style={styles.statCardAmount}>₹2,450</Text>
                  <Text style={[styles.statCardChange, { color: COLORS.successGreen }]}>(+5%)</Text>
                </View>
              </View>
            </View>
            <View style={styles.overviewRow}>
              <View style={[styles.homeStatCard, styles.homeStatCardGold]}>
                <View style={styles.statCardHeader}>
                  <Text style={styles.statCardTitle}>Savings</Text>
                  <PiggyBank size={14} color={COLORS.gold} />
                </View>
                <View style={styles.statCardContent}>
                  <Text style={styles.statCardAmount}>+₹320</Text>
                  <Text style={styles.statCardSubtext}>This week</Text>
                </View>
              </View>
              <View style={[styles.homeStatCard, styles.homeStatCardBlue]}>
                <View style={styles.statCardHeader}>
                  <Text style={styles.statCardTitle}>Top Spend</Text>
                  <Eye size={14} color={COLORS.safeBlue} />
                </View>
                <View style={styles.statCardContent}>
                  <Text style={styles.statCardAmount}>Wed</Text>
                  <Text style={styles.statCardSubtext}>₹480</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Summary with Icons */}
        <View style={styles.summarySection}>
          <View style={[styles.summaryCard, styles.summaryCardGreen]}>
            <Text style={styles.summaryValue}>{state.saves}</Text>
            <View style={styles.summaryCardMiddle}>
              <View style={[styles.summaryIconContainer, { backgroundColor: 'rgba(0, 224, 150, 0.2)' }]}>
                <Snowflake size={24} color={COLORS.safeBlue} />
              </View>
              <Text style={styles.summaryLabel}>Freezes</Text>
            </View>
            <Text style={styles.summaryAmount}>₹{state.totalSaved.toLocaleString()}</Text>
          </View>
          <View style={[styles.summaryCard, styles.summaryCardRed]}>
            <Text style={styles.summaryValue}>{state.fouls}</Text>
            <View style={styles.summaryCardMiddle}>
              <View style={[styles.summaryIconContainer, { backgroundColor: 'rgba(255, 77, 77, 0.2)' }]}>
                <AlertCircle size={24} color={COLORS.alertRed} />
              </View>
              <Text style={styles.summaryLabel}>Tax Paid</Text>
            </View>
            <Text style={styles.summaryAmount}>₹{state.totalTaxPaid.toLocaleString()}</Text>
          </View>
        </View>

        {/* Quick Insights Card */}
        <View style={styles.insightsCard}>
          <View style={styles.insightsCardHeader}>
            <Text style={styles.insightsCardTitle}>Quick Insights</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <MoreVertical size={18} color={COLORS.greyLight} />
            </TouchableOpacity>
          </View>
          <View style={styles.insightsContent}>
            <View style={styles.insightItem}>
              <CheckCircle size={16} color={COLORS.successGreen} />
              <Text style={styles.insightsText}>
                You've saved ₹{state.totalSaved.toLocaleString()} this month by freezing transactions.
              </Text>
            </View>
            <View style={styles.insightItem}>
              <Award size={16} color={COLORS.gold} />
              <Text style={styles.insightsText}>
                Your discipline earned you {state.goldEarned}mg of digital gold saved in your Jar app! 🥇
              </Text>
            </View>
          </View>
        </View>

        {/* Gold Portfolio Card */}
        <View style={styles.portfolioCard}>
          <View style={styles.portfolioCardHeader}>
            <Text style={styles.portfolioCardTitle}>Gold Portfolio</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <MoreVertical size={18} color={COLORS.greyLight} />
            </TouchableOpacity>
          </View>
          <Text style={styles.portfolioCardAmount}>{state.goldEarned}mg</Text>
          <Text style={styles.portfolioCardSubtitle}>Saved in Jar app</Text>
          <View style={styles.portfolioProgressContainer}>
            <View style={styles.portfolioProgressBar}>
              <View style={[styles.portfolioProgressFill, { width: '45%' }]} />
            </View>
            <Text style={styles.portfolioProgressText}>45% of monthly goal</Text>
          </View>
        </View>

        {/* Main Actions */}
        <View style={styles.homeActionsContainer}>
          <Text style={styles.simulateInstruction}>Try spending more than ₹{(state.dailyLimit || 2000).toLocaleString()}</Text>
          <TouchableOpacity
            style={styles.simulateButton}
            onPress={() => navigation.getParent()?.navigate('TriggerOverlay')}
            activeOpacity={0.8}
          >
            <ShoppingBag size={22} color={COLORS.white} />
            <Text style={styles.simulateButtonText}>Simulate Purchase (PhonePe)</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

// Tab 2: Vault Tab (Frozen Money, Gold, History)
function VaultTab({ navigation }: any) {
  const { state } = useContext(AppContext);
  
  if (!state) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.vaultContent}>
          <Text style={styles.vaultTitle}>Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.vaultContainer} contentContainerStyle={styles.vaultContent}>
        {/* Professional Header */}
        <View style={styles.professionalHeader}>
          <View style={styles.headerLeft}>
            <View style={[styles.userAvatar, { backgroundColor: COLORS.purple }]}>
              <Wallet size={20} color={COLORS.white} />
            </View>
            <View>
              <Text style={styles.headerGreeting}>Your Vault</Text>
              <Text style={styles.headerName}>Total Assets</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerIconButton} activeOpacity={0.7}>
              <Search size={22} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIconButton} activeOpacity={0.7}>
              <MoreVertical size={22} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Gold Earned Card */}
        <View style={[styles.vaultCard, { borderColor: 'rgba(242, 201, 76, 0.4)', backgroundColor: 'rgba(242, 201, 76, 0.12)' }]}>
          <View style={styles.vaultCardHeader}>
            <View style={[styles.vaultIconContainer, { backgroundColor: 'rgba(242, 201, 76, 0.2)' }]}>
              <Coins size={28} color={COLORS.gold} />
            </View>
            <View style={styles.vaultCardHeaderText}>
              <Text style={styles.vaultCardTitle}>Digital Gold</Text>
              <Text style={styles.vaultCardSubtitle}>Saved in Jar app</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7}>
              <ChevronRight size={20} color={COLORS.greyLight} />
            </TouchableOpacity>
          </View>
          <Text style={styles.vaultCardAmount}>{state.goldEarned}mg</Text>
          <View style={styles.vaultCardFooter}>
            <View style={styles.vaultCardFooterItem}>
              <TrendingUp size={14} color={COLORS.successGreen} />
              <Text style={styles.vaultCardFooterText}>Earned from freezes & taxes</Text>
            </View>
          </View>
        </View>

        {/* Frozen Money Card */}
        <View style={[styles.vaultCard, { borderColor: 'rgba(0, 240, 255, 0.4)', backgroundColor: 'rgba(0, 240, 255, 0.12)' }]}>
          <View style={styles.vaultCardHeader}>
            <View style={[styles.vaultIconContainer, { backgroundColor: 'rgba(0, 240, 255, 0.2)' }]}>
              <Snowflake size={28} color={COLORS.safeBlue} />
            </View>
            <View style={styles.vaultCardHeaderText}>
              <Text style={styles.vaultCardTitle}>Frozen Money</Text>
              <Text style={styles.vaultCardSubtitle}>24h lock period</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7}>
              <ChevronRight size={20} color={COLORS.greyLight} />
            </TouchableOpacity>
          </View>
          <Text style={styles.vaultCardAmount}>₹{state.totalSaved.toLocaleString()}</Text>
          <View style={styles.vaultCardFooter}>
            <View style={styles.vaultCardFooterItem}>
              <Clock size={14} color={COLORS.safeBlue} />
              <Text style={styles.vaultCardFooterText}>Currently frozen</Text>
            </View>
          </View>
        </View>

        {/* Tax Investments Card */}
        <View style={[styles.vaultCard, { borderColor: 'rgba(0, 224, 150, 0.4)', backgroundColor: 'rgba(0, 224, 150, 0.12)' }]}>
          <View style={styles.vaultCardHeader}>
            <View style={[styles.vaultIconContainer, { backgroundColor: 'rgba(0, 224, 150, 0.2)' }]}>
              <TrendingUp size={28} color={COLORS.successGreen} />
            </View>
            <View style={styles.vaultCardHeaderText}>
              <Text style={styles.vaultCardTitle}>Tax Investments</Text>
              <Text style={styles.vaultCardSubtitle}>Auto-invested</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7}>
              <ChevronRight size={20} color={COLORS.greyLight} />
            </TouchableOpacity>
          </View>
          <Text style={styles.vaultCardAmount}>₹{state.totalTaxPaid.toLocaleString()}</Text>
          <View style={styles.vaultCardFooter}>
            <View style={styles.vaultCardFooterItem}>
              <Coins size={14} color={COLORS.gold} />
              <Text style={styles.vaultCardFooterText}>Auto-invested in gold via Jar app</Text>
            </View>
          </View>
        </View>

        {/* History */}
        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>📜 Recent History</Text>
          <View style={styles.historyItem}>
            <Text style={styles.historyItemText}>Froze ₹3,500 - Amazon Purchase</Text>
            <Text style={styles.historyItemDate}>2 hours ago</Text>
          </View>
          <View style={styles.historyItem}>
            <Text style={styles.historyItemText}>Paid ₹350 tax - Unlocked transaction</Text>
            <Text style={styles.historyItemDate}>Yesterday</Text>
          </View>
          <View style={styles.historyItem}>
            <Text style={styles.historyItemText}>Froze ₹2,000 - Myntra Purchase</Text>
            <Text style={styles.historyItemDate}>3 days ago</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// Tab 3: Referee AI Tab (Roasts, Advice, Blocked Transactions)
function RefereeAITab({ navigation }: any) {
  const { state } = useContext(AppContext);

  if (!state) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.dashboardContent}>
          <Text style={styles.dashboardTitle}>Loading...</Text>
        </View>
      </View>
    );
  }

  const handleShare = () => {
    alert('Share feature would open Instagram Stories here!');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.dashboardContainer} contentContainerStyle={styles.dashboardContent}>
        {/* Professional Header */}
        <View style={styles.professionalHeader}>
          <View style={styles.headerLeft}>
            <View style={[styles.userAvatar, { backgroundColor: COLORS.purple }]}>
              <Bot size={20} color={COLORS.white} />
            </View>
            <View>
              <Text style={styles.headerGreeting}>AI Coach</Text>
              <Text style={styles.headerName}>Referee Assistant</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerIconButton} activeOpacity={0.7}>
              <Search size={22} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIconButton} activeOpacity={0.7}>
              <MoreVertical size={22} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Latest Roast Card */}
        <View style={styles.roastCard}>
          <View style={styles.roastCardHeader}>
            <View style={styles.roastHeader}>
              <View style={styles.roastAvatar}>
                <Skull size={20} color={COLORS.white} />
              </View>
              <View>
                <Text style={styles.roastUsername}>Jar Referee 💀</Text>
                <Text style={styles.roastHandle}>@jarreferee</Text>
              </View>
            </View>
            <TouchableOpacity activeOpacity={0.7}>
              <MoreVertical size={18} color={COLORS.greyLight} />
            </TouchableOpacity>
          </View>
          <Text style={styles.roastText}>
            Rahul paid me ₹{state.totalTaxPaid.toLocaleString()} this month just to buy useless gadgets. I love this guy. #JarReferee
          </Text>
          <TouchableOpacity style={styles.shareButton} onPress={handleShare} activeOpacity={0.8}>
            <Share2 size={18} color={COLORS.gold} />
            <Text style={styles.shareButtonText}>Share on Instagram Stories</Text>
          </TouchableOpacity>
        </View>

        {/* AI Advice Card */}
        <View style={styles.adviceCard}>
          <View style={styles.adviceCardHeader}>
            <Text style={styles.adviceCardTitle}>AI Advice</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <MoreVertical size={18} color={COLORS.greyLight} />
            </TouchableOpacity>
          </View>
          <Text style={styles.adviceText}>
            You're doing great! You've saved ₹{state.totalSaved.toLocaleString()} this month. Keep it up!
          </Text>
        </View>

        {/* Blocked Transactions Card */}
        <View style={styles.blockedCard}>
          <View style={styles.blockedCardHeader}>
            <Text style={styles.blockedCardTitle}>Blocked Transactions</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <MoreVertical size={18} color={COLORS.greyLight} />
            </TouchableOpacity>
          </View>
          <View style={styles.blockedList}>
            <View style={styles.blockedItem}>
              <View style={styles.blockedItemLeft}>
                <AlertCircle size={18} color={COLORS.alertRed} />
                <Text style={styles.blockedItemText}>Amazon - ₹3,500</Text>
              </View>
              <Text style={styles.blockedItemStatus}>Frozen</Text>
            </View>
            <View style={styles.blockedItem}>
              <View style={styles.blockedItemLeft}>
                <AlertCircle size={18} color={COLORS.alertRed} />
                <Text style={styles.blockedItemText}>Myntra - ₹2,000</Text>
              </View>
              <Text style={styles.blockedItemStatus}>Frozen</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// Tab 4: Settings Tab
function SettingsTab({ navigation }: any) {
  const { state, updateState } = useContext(AppContext);
  
  if (!state || !updateState) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.settingsContent}>
          <Text style={styles.settingsTitle}>Loading...</Text>
        </View>
      </View>
    );
  }
  
  const [dailyLimit, setDailyLimit] = useState((state?.dailyLimit || 2000).toString());
  const [selectedPersonality, setSelectedPersonality] = useState<'guardian' | 'roaster'>(state?.personality || 'roaster');
  const [apiKey, setApiKey] = useState('');
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    // Load API key status
    const checkApiKey = async () => {
      const hasKey = await geminiService.hasApiKey();
      setHasApiKey(hasKey);
      if (hasKey) {
        const key = await geminiService.loadApiKey();
        if (key) {
          // Show masked version
          setApiKey(key.substring(0, 7) + '...' + key.substring(key.length - 4));
        }
      }
    };
    checkApiKey();
  }, []);

  const handleSaveApiKey = async () => {
    if (apiKey.trim().length > 0) {
      await geminiService.saveApiKey(apiKey.trim());
      setHasApiKey(true);
      setApiKeyVisible(false);
      setApiKey('');
      alert('Google Gemini API key saved!');
    }
  };

  const handleRemoveApiKey = async () => {
    await geminiService.saveApiKey('');
    setHasApiKey(false);
    setApiKey('');
    setApiKeyVisible(false);
    alert('API key removed. Using fallback responses.');
  };

  const handleSave = () => {
    updateState({
      dailyLimit: parseInt(dailyLimit) || 2000,
      personality: selectedPersonality,
    });
    alert('Settings saved!');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.settingsContainer} contentContainerStyle={styles.settingsContent}>
        <Text style={styles.settingsTitle}>⚙️ Settings</Text>

        {/* Spend Limit */}
        <View style={styles.settingsCard}>
          <Text style={styles.settingsCardTitle}>Daily Spend Limit</Text>
          <View style={styles.limitInputContainer}>
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              style={styles.limitInput}
              value={dailyLimit}
              onChangeText={setDailyLimit}
              keyboardType="numeric"
              placeholder="2000"
              placeholderTextColor={COLORS.grey}
            />
          </View>
        </View>

        {/* AI Persona */}
        <View style={styles.settingsCard}>
          <Text style={styles.settingsCardTitle}>AI Persona</Text>
          <View style={styles.personalityContainer}>
            <TouchableOpacity
              style={[
                styles.personalityOption,
                selectedPersonality === 'guardian' && styles.personalityOptionSelected,
              ]}
              onPress={() => setSelectedPersonality('guardian')}
              activeOpacity={0.7}
            >
              <Text style={styles.personalityEmoji}>🛡️</Text>
              <Text style={styles.personalityText}>Guardian</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.personalityOption,
                selectedPersonality === 'roaster' && styles.personalityOptionSelectedRoaster,
              ]}
              onPress={() => setSelectedPersonality('roaster')}
              activeOpacity={0.7}
            >
              <Text style={styles.personalityEmoji}>💀</Text>
              <Text style={styles.personalityText}>Roaster</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Freeze Duration */}
        <View style={styles.settingsCard}>
          <Text style={styles.settingsCardTitle}>Freeze Duration</Text>
          <Text style={styles.settingsCardText}>24 hours (default)</Text>
        </View>

        {/* Gemini API Key */}
        <View style={styles.settingsCard}>
          <Text style={styles.settingsCardTitle}>Google Gemini API Key (Optional)</Text>
          <Text style={styles.settingsCardSubtext}>
            Add your Google Gemini API key for AI-powered chat. Leave empty to use fallback responses.
          </Text>
          {hasApiKey && !apiKeyVisible && (
            <View style={styles.apiKeyStatus}>
              <View style={styles.apiKeyStatusRow}>
                <CheckCircle size={16} color={COLORS.successGreen} />
                <Text style={styles.apiKeyStatusText}>API key configured</Text>
              </View>
              <TouchableOpacity onPress={handleRemoveApiKey} style={styles.removeApiKeyButton}>
                <Text style={styles.removeApiKeyText}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}
          {(!hasApiKey || apiKeyVisible) && (
            <View style={styles.apiKeyInputContainer}>
              <TextInput
                style={styles.apiKeyInput}
                value={apiKey}
                onChangeText={setApiKey}
                placeholder="sk-..."
                placeholderTextColor={COLORS.grey}
                secureTextEntry={!apiKeyVisible}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                onPress={() => setApiKeyVisible(!apiKeyVisible)}
                style={styles.eyeButton}
              >
                <Eye size={20} color={COLORS.greyLight} />
              </TouchableOpacity>
            </View>
          )}
          {(!hasApiKey || apiKeyVisible) && (
            <TouchableOpacity
              onPress={handleSaveApiKey}
              style={[styles.secondaryButton, { marginTop: 12 }]}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>Save API Key</Text>
            </TouchableOpacity>
          )}
          {hasApiKey && !apiKeyVisible && (
            <TouchableOpacity
              onPress={() => setApiKeyVisible(true)}
              style={[styles.secondaryButton, { marginTop: 12 }]}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>Change API Key</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Privacy Controls */}
        <View style={styles.settingsCard}>
          <Text style={styles.settingsCardTitle}>Privacy Controls</Text>
          <Text style={styles.settingsCardText}>We never record PINs or passwords</Text>
          <Text style={styles.settingsCardText}>All data is stored locally</Text>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleSave} activeOpacity={0.8}>
          <Text style={styles.primaryButtonText}>Save Settings</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// Main Tabs Navigator
function MainTabsNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.backgroundCard,
          borderTopColor: 'rgba(139, 92, 246, 0.2)',
          borderTopWidth: 1,
          height: 65,
          paddingBottom: 10,
          paddingTop: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 10,
        },
        tabBarActiveTintColor: COLORS.purple,
        tabBarInactiveTintColor: COLORS.grey,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
      backBehavior="initialRoute"
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeTab}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size, focused }: any) => {
            const iconColor = color || (focused ? COLORS.purple : COLORS.grey);
            const iconSize = size || 24;
            return <Home size={iconSize} color={iconColor} />;
          },
        }}
      />
      <Tab.Screen
        name="VaultTab"
        component={VaultTab}
        options={{
          tabBarLabel: 'Vault',
          tabBarIcon: ({ color, size, focused }: any) => {
            const iconColor = color || (focused ? COLORS.purple : COLORS.grey);
            const iconSize = size || 24;
            return <Gift size={iconSize} color={iconColor} />;
          },
        }}
      />
      <Tab.Screen
        name="RefereeAITab"
        component={RefereeAITab}
        options={{
          tabBarLabel: 'AI Coach',
          tabBarIcon: ({ color, size, focused }: any) => {
            const iconColor = color || (focused ? COLORS.purple : COLORS.grey);
            const iconSize = size || 24;
            return <Bot size={iconSize} color={iconColor} />;
          },
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsTab}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size, focused }: any) => {
            const iconColor = color || (focused ? COLORS.purple : COLORS.grey);
            const iconSize = size || 24;
            return <Settings size={iconSize} color={iconColor} />;
          },
        }}
      />
    </Tab.Navigator>
  );
}

// Screen 10: The Locker Room (Completely Rebuilt)
function DashboardScreen({ navigation }: any) {
  const { state } = useContext(AppContext);

  const handleShare = () => {
    // Mock share functionality
    alert('Share feature would open Instagram Stories here!');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.dashboardContainer} contentContainerStyle={styles.dashboardContent}>
        <Text style={styles.dashboardTitle}>Season Stats 📊</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardGreen]}>
            <TrendingUp size={32} color={COLORS.successGreen} />
            <Text style={styles.statValue}>Saves: {state.saves}</Text>
            <Text style={styles.statAmount}>(₹{state.saves * 3500})</Text>
          </View>
          <View style={[styles.statCard, styles.statCardRed]}>
            <AlertCircle size={32} color={COLORS.alertRed} />
            <Text style={styles.statValue}>Fouls: {state.fouls}</Text>
            <Text style={styles.statAmount}>(₹{state.fouls * 350} Tax)</Text>
          </View>
        </View>
        <View style={styles.roastCard}>
          <View style={styles.roastHeader}>
            <Text style={styles.roastUsername}>Jar Referee 💀</Text>
            <Text style={styles.roastHandle}>@jarreferee</Text>
          </View>
          <Text style={styles.roastText}>
            Rahul paid me ₹{state.fouls * 350} this month just to buy useless gadgets. I love this guy. #JarReferee
          </Text>
          <TouchableOpacity style={styles.shareButton} onPress={handleShare} activeOpacity={0.8}>
            <Share2 size={20} color={COLORS.gold} />
            <Text style={styles.shareButtonText}>Share on Instagram Stories 🚀</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.dashboardActionsContainer}>
          <TouchableOpacity
            style={styles.dashboardBackButton}
            onPress={() => navigation.getParent()?.navigate('MainTabs')}
            activeOpacity={0.8}
          >
            <ArrowRight size={20} color={COLORS.gold} style={{ transform: [{ rotate: '180deg' }] }} />
            <Text style={styles.dashboardBackButtonText}>Back to Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.restartButton}
            onPress={() => navigation.navigate('Onboarding1')}
            activeOpacity={0.8}
          >
            <RotateCcw size={24} color={COLORS.gold} />
            <Text style={styles.restartButtonText}>Restart Demo</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

// App Provider Component
function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    dailyLimit: 2000,
    personality: 'roaster',
    saves: 3,
    fouls: 2,
    goldEarned: 5,
    totalSaved: 10500,
    totalTaxPaid: 700,
  });
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize database and load data
  useEffect(() => {
    const loadData = async () => {
      try {
        await initializeDatabase();
        const [settings, stats] = await Promise.all([
          UserSettingsDB.get(),
          StatsDB.get(),
        ]);
        
        setState({
          dailyLimit: settings.dailyLimit,
          personality: settings.personality,
          saves: stats.saves,
          fouls: stats.fouls,
          goldEarned: stats.goldEarned,
          totalSaved: stats.totalSaved,
          totalTaxPaid: stats.totalTaxPaid,
        });
        
        // Clear rule engine cache when settings load
        ruleEngine.clearCache();
        setIsInitialized(true);
      } catch (error) {
        console.error('Error loading app data:', error);
        setIsInitialized(true); // Continue even if load fails
      }
    };

    loadData();
  }, []);

  const updateState = async (updates: Partial<AppState>) => {
    setState((prev) => {
      const newState = { ...prev, ...updates };
      
      // Persist to database
      if (updates.dailyLimit !== undefined || updates.personality !== undefined) {
        UserSettingsDB.update({
          dailyLimit: newState.dailyLimit,
          personality: newState.personality,
        }).then(() => {
          ruleEngine.clearCache(); // Clear cache when settings change
        });
      }
      
      if (updates.saves !== undefined || updates.fouls !== undefined || 
          updates.goldEarned !== undefined || updates.totalSaved !== undefined || 
          updates.totalTaxPaid !== undefined) {
        StatsDB.update({
          saves: newState.saves,
          fouls: newState.fouls,
          goldEarned: newState.goldEarned,
          totalSaved: newState.totalSaved,
          totalTaxPaid: newState.totalTaxPaid,
        });
      }
      
      return newState;
    });
  };

  const refreshStats = async () => {
    try {
      const stats = await StatsDB.get();
      const settings = await UserSettingsDB.get();
      setState((prev) => ({
        ...prev,
        ...stats,
        dailyLimit: settings.dailyLimit,
        personality: settings.personality,
      }));
    } catch (error) {
      console.error('Error refreshing stats:', error);
    }
  };

  // Show loading state while initializing
  if (!isInitialized) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: COLORS.white }}>Loading...</Text>
      </View>
    );
  }

  return (
    <AppContext.Provider value={{ state, updateState, refreshStats }}>
      {children}
    </AppContext.Provider>
  );
}

// Main App Component
function AppNavigator() {
  // Fonts will use system fonts for now (Manrope/Inter can be added later)
  // const [fontsLoaded] = useFonts({
  //   'Manrope-Bold': require('@expo/google-fonts/manrope/Manrope-Bold.ttf'),
  //   'Manrope-Regular': require('@expo/google-fonts/manrope/Manrope-Regular.ttf'),
  //   'Inter-Bold': require('@expo/google-fonts/inter/Inter-Bold.ttf'),
  //   'Inter-Regular': require('@expo/google-fonts/inter/Inter-Regular.ttf'),
  // });

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: COLORS.background },
        }}
      >
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Onboarding1" component={OnboardingScreen1} />
            <Stack.Screen name="Permission" component={PermissionScreen} />
        <Stack.Screen 
          name="Contract" 
          component={ContractScreen}
          options={{ gestureEnabled: false }}
        />
        <Stack.Screen 
          name="MainTabs" 
          component={MainTabsNavigator}
          options={{ gestureEnabled: false }}
        />
        <Stack.Screen name="TriggerOverlay" component={TriggerOverlayScreen} />
        <Stack.Screen name="Alert" component={AlertScreen} />
        <Stack.Screen name="ChatScreen" component={ChatScreen} />
        <Stack.Screen name="TaxDeal" component={TaxDealScreen} />
        <Stack.Screen name="Unlock" component={UnlockScreen} />
        <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
        <Stack.Screen name="FreezeScreen" component={FreezeScreen} />
        <Stack.Screen name="Thaw" component={ThawScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppNavigator />
    </AppProvider>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  // Onboarding Styles
  onboardingScroll: {
    flex: 1,
  },
  onboardingContent: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  onboardingContentConsolidated: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 40,
    paddingBottom: 40,
  },
  onboardingSubtitle: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.8,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
  },
  // Compact Feature List
  featureListCompact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  featureItemCompact: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  featureTitleCompact: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
  },
  featureDescriptionCompact: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 16,
  },
  // Compact Benefits Grid
  benefitsGridCompact: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 32,
  },
  benefitCardCompact: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  benefitTitleCompact: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  benefitTextCompact: {
    fontSize: 11,
    color: COLORS.white,
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 16,
  },
  benefitIconCompact: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onboardingAnimatedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onboardingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gold,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  onboardingCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 28,
    marginVertical: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  onboardingCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 12,
  },
  onboardingCardText: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.8,
    lineHeight: 24,
    marginBottom: 8,
  },
  onboardingStats: {
    flexDirection: 'row',
    gap: 16,
    width: '100%',
    marginBottom: 32,
  },
  statItem: {
    flex: 1,
    backgroundColor: 'rgba(255, 77, 77, 0.1)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 77, 77, 0.3)',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.alertRed,
    marginBottom: 4,
  },
  onboardingStatLabel: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.7,
    textAlign: 'center',
  },
  featureList: {
    width: '100%',
    gap: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.background,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.7,
    lineHeight: 20,
  },
  benefitsGrid: {
    width: '100%',
    gap: 16,
    marginBottom: 32,
  },
  benefitCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  benefitIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  benefitTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
    lineHeight: 20,
  },
  onboardingPagination: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: COLORS.gold,
  },
  onboardingButtonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  heroContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  heroEmoji: {
    fontSize: 120,
    marginBottom: 20,
  },
  heroIcon: {
    marginTop: 20,
  },
  headline: {
    fontSize: 44,
    fontWeight: '800',
    color: COLORS.gold,
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.white,
    textAlign: 'center',
    opacity: 0.8,
    marginBottom: 48,
    lineHeight: 26,
  },
  primaryButton: {
    backgroundColor: COLORS.gold,
    paddingVertical: 20,
    paddingHorizontal: 48,
    borderRadius: 24,
    minWidth: 200,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.background,
  },
  // TriggerOverlay Styles
  shoppingBackground: {
    flex: 1,
    backgroundColor: '#E8E8E8',
    padding: 20,
  },
  shoppingHeader: {
    paddingTop: 60,
    paddingBottom: 20,
  },
  shoppingText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  productCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productText: {
    fontSize: 18,
    color: '#333',
  },
  productPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.4,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
  },
  bottomSheetBlur: {
    flex: 1,
    backgroundColor: 'rgba(13, 13, 13, 0.9)',
    paddingTop: 12,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  bottomSheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.grey,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 24,
  },
  scanningContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  scanningText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.gold,
    marginBottom: 20,
  },
  scanningDots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.gold,
  },
  // Alert Styles
  alertFlashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  alertContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    zIndex: 2,
  },
  alertCardContainer: {
    position: 'relative',
    marginBottom: 32,
  },
  alertIcon: {
    marginBottom: 0,
    shadowColor: COLORS.alertRed,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  alertCardShadow: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: -8,
    bottom: -8,
    backgroundColor: 'rgba(255, 0, 0, 0.3)',
    borderRadius: 20,
    zIndex: -1,
  },
  foulText: {
    fontSize: 72,
    fontWeight: '900',
    color: COLORS.alertRed,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 6,
    textShadowColor: 'rgba(255, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  foulTextUnderline: {
    width: '80%',
    height: 4,
    backgroundColor: COLORS.alertRed,
    alignSelf: 'center',
    marginBottom: 32,
    shadowColor: COLORS.alertRed,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  alertDataContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 48,
    width: '100%',
  },
  alertDataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  alertLabel: {
    fontSize: 20,
    color: COLORS.white,
    opacity: 0.8,
  },
  alertValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  alertValueRed: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.alertRed,
  },
  alertButtonsContainer: {
    flexDirection: 'row',
    gap: 20,
    width: '100%',
  },
  alertButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  freezeButton: {
    borderColor: COLORS.safeBlue,
  },
  negotiateButton: {
    borderColor: COLORS.alertRed,
  },
  alertButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  // ChatScreen Styles
  chatHeader: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: COLORS.background,
  },
  chatHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chatBackButton: {
    padding: 8,
  },
  chatHeaderText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  chatStatusText: {
    fontSize: 14,
    color: COLORS.greyLight,
    marginTop: 2,
  },
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    padding: 20,
    paddingBottom: 100,
    flexGrow: 1,
  },
  chatBubble: {
    maxWidth: '80%',
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
    flexDirection: 'row',
    gap: 12,
  },
  chatBubbleAI: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    alignSelf: 'flex-start',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  chatBubbleUser: {
    backgroundColor: 'rgba(0, 240, 255, 0.2)',
    alignSelf: 'flex-end',
    borderTopRightRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.3)',
  },
  chatBubbleContent: {
    flex: 1,
  },
  chatAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatAvatarText: {
    fontSize: 18,
  },
  chatBubbleTax: {
    borderColor: COLORS.gold,
    borderWidth: 2,
    backgroundColor: 'rgba(242, 201, 76, 0.25)',
  },
  chatBubbleEmergency: {
    borderColor: COLORS.alertRed,
    borderWidth: 2,
    backgroundColor: 'rgba(255, 77, 77, 0.15)',
  },
  emergencyBadge: {
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 77, 77, 0.3)',
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  emergencyBadgeText: {
    fontSize: 12,
    color: COLORS.alertRed,
    fontWeight: '600',
  },
  typingIndicator: {
    padding: 12,
  },
  typingDots: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingLeft: 8,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.greyLight,
  },
  chatText: {
    fontSize: 16,
    lineHeight: 22,
  },
  chatTextAI: {
    color: COLORS.gold,
  },
  chatTextUser: {
    color: COLORS.safeBlue,
  },
  replyButton: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  replyButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.background,
  },
  sliderContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(13, 13, 13, 0.95)',
    padding: 24,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  sliderLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 16,
    textAlign: 'center',
  },
  sliderTrack: {
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 30,
    position: 'relative',
    marginBottom: 12,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: COLORS.gold,
    borderRadius: 30,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  sliderThumb: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.white,
    position: 'absolute',
    top: 0,
    left: -30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 10,
  },
  sliderAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.gold,
    textAlign: 'center',
  },
  sliderCompleteText: {
    fontSize: 14,
    color: COLORS.successGreen,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  // FreezeScreen Styles
  freezeContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  iceCube: {
    width: 200,
    height: 200,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 240, 255, 0.2)',
    borderWidth: 4,
    borderColor: COLORS.safeBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  freezeTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.safeBlue,
    marginBottom: 8,
  },
  freezeSubtitle: {
    fontSize: 24,
    color: COLORS.white,
    marginBottom: 24,
    opacity: 0.9,
  },
  freezeDescription: {
    fontSize: 16,
    color: COLORS.white,
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 48,
    lineHeight: 24,
  },
  // Dashboard Styles
  dashboardContainer: {
    flex: 1,
  },
  dashboardContent: {
    padding: 24,
    paddingTop: 60,
  },
  dashboardTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.gold,
    marginBottom: 32,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 12,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.7,
  },
  viralCard: {
    backgroundColor: 'rgba(255, 77, 77, 0.15)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    borderWidth: 2,
    borderColor: COLORS.alertRed,
  },
  viralCardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.alertRed,
    marginBottom: 12,
  },
  viralCardText: {
    fontSize: 16,
    color: COLORS.white,
    lineHeight: 24,
    opacity: 0.9,
  },
  restartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: 'rgba(242, 201, 76, 0.2)',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  restartButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  // Splash Screen Styles
  splashContainer: {
    flex: 1,
  },
  splashGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  splashLogoContainer: {
    alignItems: 'center',
    marginBottom: 60,
    zIndex: 10,
  },
  moneyBagContainer: {
    position: 'relative',
    marginBottom: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moneyBag: {
    width: 140,
    height: 160,
    backgroundColor: COLORS.moneyBagBeige,
    borderRadius: 70,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.moneyBagBrown,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  moneyBagSymbol: {
    fontSize: 64,
    fontWeight: '900',
    color: COLORS.moneyBagBrown,
    letterSpacing: -2,
  },
  moneyBagKnot: {
    position: 'absolute',
    top: -8,
    width: 50,
    height: 20,
    backgroundColor: COLORS.moneyBagBrown,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#6B5238',
  },
  splashTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 1,
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  splashSubtitle: {
    fontSize: 18,
    color: COLORS.white,
    opacity: 0.9,
    fontWeight: '600',
  },
  splashLoadingContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginTop: 40,
    zIndex: 10,
  },
  splashDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.white,
    opacity: 0.8,
  },
  // Decorative Coin Elements
  splashCoinLeft: {
    position: 'absolute',
    left: 40,
    top: '30%',
    zIndex: 5,
  },
  splashCoinRight: {
    position: 'absolute',
    right: 50,
    top: '35%',
    zIndex: 5,
  },
  splashCoinTopLeft: {
    position: 'absolute',
    left: 60,
    top: '15%',
    zIndex: 5,
  },
  splashCoinTopRight: {
    position: 'absolute',
    right: 70,
    top: '18%',
    zIndex: 5,
  },
  coinContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    position: 'relative',
  },
  coinContainerSmall: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  coinSymbol: {
    position: 'absolute',
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.moneyBagBrown,
  },
  // Decorative Banknote Elements
  splashNoteLeft: {
    position: 'absolute',
    left: 20,
    bottom: '25%',
    zIndex: 5,
    transform: [{ rotate: '-15deg' }],
  },
  splashNoteRight: {
    position: 'absolute',
    right: 30,
    bottom: '30%',
    zIndex: 5,
    transform: [{ rotate: '12deg' }],
  },
  banknoteContainer: {
    width: 80,
    height: 50,
    backgroundColor: COLORS.banknoteGreenLight,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.banknoteGreen,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  banknoteSymbol: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.banknoteGreen,
    opacity: 0.6,
  },
  // Home Screen Styles
  homeContainer: {
    flex: 1,
  },
  homeContent: {
    padding: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  homeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  homeWelcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  homePersonalityBadge: {
    backgroundColor: 'rgba(242, 201, 76, 0.2)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  homePersonalityText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  homeStatsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  homeStatCard: {
    flex: 1,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
    minHeight: 110,
    justifyContent: 'space-between',
  },
  homeStatCardGreen: {
    borderColor: COLORS.successGreen,
  },
  homeStatCardRed: {
    borderColor: COLORS.alertRed,
  },
  homeStatCardGold: {
    borderColor: 'rgba(242, 201, 76, 0.3)',
    backgroundColor: 'rgba(242, 201, 76, 0.12)',
  },
  homeStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 8,
    marginBottom: 4,
  },
  homeStatLabel: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.7,
    marginBottom: 4,
  },
  homeStatAmount: {
    fontSize: 11,
    color: COLORS.white,
    opacity: 0.6,
  },
  homeActionsContainer: {
    marginBottom: 32,
    gap: 16,
  },
  homePrimaryButton: {
    backgroundColor: COLORS.gold,
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    borderColor: COLORS.gold,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
  },
  homePrimaryButtonText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.background,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  homePrimaryButtonSubtext: {
    fontSize: 13,
    color: COLORS.background,
    opacity: 0.7,
  },
  simulateInstruction: {
    fontSize: 15,
    color: COLORS.greyLight,
    textAlign: 'center',
    marginBottom: 16,
    opacity: 0.9,
  },
  simulateButton: {
    backgroundColor: '#007AFF',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  simulateButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: -0.2,
  },
  homeSecondaryButton: {
    backgroundColor: 'transparent',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  homeSecondaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  homeRecentContainer: {
    marginTop: 16,
  },
  homeRecentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 12,
  },
  homeRecentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  homeRecentText: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
    marginBottom: 8,
    lineHeight: 20,
  },
  // Dashboard Back Button Styles
  dashboardActionsContainer: {
    gap: 16,
  },
  dashboardBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(242, 201, 76, 0.1)',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  dashboardBackButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  // New Styles for Enhanced Screens
  heroIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 20,
  },
  heroJarEmoji: {
    fontSize: 100,
  },
  // Contract Screen Styles
  contractContainer: {
    flex: 1,
  },
  contractContent: {
    padding: 24,
    paddingTop: 60,
  },
  contractTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.gold,
    marginBottom: 32,
  },
  contractCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 28,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  contractCardLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 16,
  },
  limitInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 12,
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
    marginRight: 8,
  },
  limitInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
    fontVariant: ['tabular-nums'],
  },
  contractMicroCopy: {
    fontSize: 14,
    color: COLORS.grey,
    fontStyle: 'italic',
  },
  personalityContainer: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
  },
  personalityOption: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  personalityOptionSelected: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(242, 201, 76, 0.1)',
  },
  personalityOptionSelectedRoaster: {
    borderColor: COLORS.alertRed,
    backgroundColor: 'rgba(255, 77, 77, 0.1)',
  },
  personalityText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.grey,
    marginTop: 8,
  },
  personalityTextSelected: {
    color: COLORS.gold,
  },
  personalityTextSelectedRoaster: {
    color: COLORS.alertRed,
  },
  personalitySubtext: {
    fontSize: 12,
    color: COLORS.grey,
    marginTop: 4,
  },
  // Enhanced TriggerOverlay Styles
  shoppingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  scanningSubtext: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.7,
    marginTop: 8,
  },
  // PhonePe Interface Styles
  phonepeContainer: {
    flex: 1,
    backgroundColor: '#5F259F',
  },
  phonepeHeader: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#5F259F',
  },
  phonepeHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  phonepeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  phonepeContent: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    paddingTop: 32,
  },
  phonepeBalanceCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  phonepeBalanceLabel: {
    fontSize: 14,
    color: COLORS.grey,
    marginBottom: 8,
  },
  phonepeBalanceAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.background,
    letterSpacing: -0.5,
  },
  phonepePaymentCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  phonepePaymentLabel: {
    fontSize: 16,
    color: COLORS.grey,
    marginBottom: 16,
    fontWeight: '600',
  },
  phonepeAmountInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#5F259F',
    paddingBottom: 12,
    marginBottom: 16,
  },
  phonepeCurrency: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.background,
    marginRight: 8,
  },
  phonepeAmountText: {
    flex: 1,
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.background,
    letterSpacing: -0.5,
  },
  phonepePaymentHint: {
    fontSize: 14,
    color: COLORS.grey,
    opacity: 0.7,
  },
  phonepePayButton: {
    backgroundColor: '#5F259F',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#5F259F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  phonepePayButtonDisabled: {
    opacity: 0.5,
  },
  phonepePayButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
  },
  phonepeSuccessContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  phonepeSuccessTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.successGreen,
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  phonepeSuccessAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.background,
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  phonepeSuccessSubtext: {
    fontSize: 16,
    color: COLORS.grey,
    textAlign: 'center',
    fontWeight: '500',
  },
  // Payment Success Screen Styles
  paymentSuccessGradient: {
    flex: 1,
  },
  paymentSuccessScroll: {
    flex: 1,
  },
  paymentSuccessContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 40,
    paddingTop: 60,
    paddingBottom: 20,
  },
  paymentSuccessButtonContainer: {
    width: '100%',
    padding: 20,
    paddingBottom: 40,
    backgroundColor: 'transparent',
  },
  paymentSuccessIconContainer: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentSuccessTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  paymentSuccessAmount: {
    fontSize: 48,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  paymentSuccessSubtext: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 48,
    fontWeight: '500',
  },
  paymentSuccessDetails: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  paymentSuccessDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  paymentSuccessDetailLabel: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
  },
  paymentSuccessDetailValue: {
    fontSize: 16,
    color: COLORS.white,
    fontWeight: '700',
  },
  paymentSuccessStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 224, 150, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.successGreen,
  },
  paymentSuccessStatusText: {
    fontSize: 14,
    color: COLORS.successGreen,
    fontWeight: '700',
  },
  paymentSuccessButton: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
    width: '100%',
    maxWidth: 400,
  },
  paymentSuccessButtonText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#5F259F',
    letterSpacing: -0.3,
  },
  // Foul Play Modal Styles
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  modalFlashOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  foulPlayModal: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -width * 0.4,
    marginTop: -200,
    width: width * 0.8,
    zIndex: 1001,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 24,
    padding: 32,
    borderWidth: 2,
    borderColor: COLORS.alertRed,
    shadowColor: COLORS.alertRed,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 20,
  },
  foulPlayModalContent: {
    alignItems: 'center',
  },
  foulPlayTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: COLORS.alertRed,
    marginTop: 20,
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: 2,
  },
  foulPlaySubtitle: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: 8,
    textAlign: 'center',
  },
  foulPlayMessage: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.alertRed,
    marginBottom: 32,
    textAlign: 'center',
  },
  foulPlayButtons: {
    width: '100%',
    gap: 12,
  },
  foulPlayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
  },
  foulPlayButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  // Enhanced Alert Styles
  alertOverflowRow: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  alertOverflowText: {
    fontSize: 18,
    color: COLORS.alertRed,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  freezeButtonOutline: {
    borderColor: COLORS.safeBlue,
    backgroundColor: 'transparent',
  },
  negotiateButtonFill: {
    borderColor: COLORS.alertRed,
    backgroundColor: COLORS.alertRed,
  },
  // Enhanced Chat Styles (duplicates removed - already defined above)
  chatInputContainerFloating: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  chatInputContainer: {
    flexDirection: 'row',
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 12 : 12,
    alignItems: 'flex-end',
  },
  chatInput: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    color: COLORS.white,
    fontSize: 16,
    maxHeight: 120,
    minHeight: 48,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    includeFontPadding: false,
  },
  sendButton: {
    marginLeft: 12,
    backgroundColor: COLORS.purple,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  // Tax Deal Styles
  taxContainer: {
    flex: 1,
  },
  taxContent: {
    padding: 24,
    paddingTop: 60,
  },
  taxTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.gold,
    marginBottom: 32,
  },
  taxCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  taxItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  taxItemLabel: {
    fontSize: 18,
    color: COLORS.white,
    opacity: 0.8,
  },
  taxItemValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  taxHighlight: {
    color: COLORS.gold,
  },
  taxDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginVertical: 16,
  },
  taxTotalLabel: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  taxTotalValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.gold,
  },
  // Unlock Styles
  unlockContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  unlockIconContainer: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unlockIcon: {
    marginBottom: 32,
  },
  unlockTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  unlockSubtitle: {
    fontSize: 18,
    color: COLORS.greyLight,
    textAlign: 'center',
    marginBottom: 32,
    fontWeight: '500',
  },
  unlockNotification: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 48,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  unlockNotificationIcon: {
    marginRight: 12,
  },
  unlockNotificationText: {
    fontSize: 16,
    color: COLORS.gold,
    fontWeight: '600',
    flex: 1,
  },
  unlockButton: {
    backgroundColor: COLORS.gold,
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
    width: '100%',
    maxWidth: 400,
  },
  unlockButtonText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.background,
    letterSpacing: -0.3,
  },
  // Enhanced FreezeScreen (Ice Vault) Styles
  toastContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(242, 201, 76, 0.9)',
    borderRadius: 12,
    padding: 16,
    zIndex: 1000,
  },
  toastText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.background,
    textAlign: 'center',
  },
  frostParticle: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: COLORS.safeBlue,
    borderRadius: 2,
  },
  iceCube3D: {
    width: 220,
    height: 220,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 240, 255, 0.15)',
    borderWidth: 3,
    borderColor: COLORS.safeBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    shadowColor: COLORS.safeBlue,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  iceCubeText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.safeBlue,
    fontVariant: ['tabular-nums'],
  },
  freezeTimer: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.safeBlue,
    fontVariant: ['tabular-nums'],
    marginBottom: 32,
    letterSpacing: 4,
  },
  // Thaw Styles
  thawContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  meltedIceContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  meltedIceEmoji: {
    fontSize: 80,
    marginBottom: 8,
  },
  meltedIceText: {
    fontSize: 40,
  },
  thawTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 16,
    textAlign: 'center',
  },
  thawSubtitle: {
    fontSize: 18,
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 48,
    opacity: 0.8,
    lineHeight: 26,
  },
  thawCardsContainer: {
    width: '100%',
    gap: 20,
  },
  thawCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
  },
  thawCardInvest: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
    marginBottom: 16,
  },
  thawCardBuy: {
    backgroundColor: 'transparent',
    borderColor: COLORS.white,
  },
  thawCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.background,
    marginTop: 12,
  },
  thawCardSubtext: {
    fontSize: 14,
    color: COLORS.background,
    opacity: 0.8,
    marginTop: 4,
  },
  // Enhanced Dashboard Styles
  statCardGreen: {
    borderColor: COLORS.successGreen,
    backgroundColor: 'rgba(0, 224, 150, 0.1)',
  },
  statCardRed: {
    borderColor: COLORS.alertRed,
    backgroundColor: 'rgba(255, 77, 77, 0.1)',
  },
  statAmount: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.7,
    marginTop: 4,
  },
  roastCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  roastCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  roastHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roastAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 77, 77, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roastUsername: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 2,
  },
  roastHandle: {
    fontSize: 13,
    color: COLORS.greyLight,
  },
  roastText: {
    fontSize: 15,
    color: COLORS.white,
    opacity: 0.9,
    lineHeight: 22,
    marginBottom: 16,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(242, 201, 76, 0.15)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(242, 201, 76, 0.3)',
  },
  shareButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gold,
  },
  // Permission Screen Styles
  permissionContainer: {
    flex: 1,
  },
  permissionContent: {
    padding: 24,
    paddingTop: 60,
  },
  permissionHeader: {
    marginBottom: 32,
  },
  permissionTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.gold,
    textAlign: 'center',
    marginBottom: 8,
  },
  permissionSubtitle: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 32,
  },
  permissionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 28,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  permissionCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 12,
  },
  permissionBodyText: {
    fontSize: 16,
    color: COLORS.white,
    lineHeight: 24,
    opacity: 0.9,
  },
  permissionChecklist: {
    gap: 16,
    marginBottom: 32,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  permissionItemActive: {
    borderColor: COLORS.successGreen,
    backgroundColor: 'rgba(0, 224, 150, 0.1)',
  },
  permissionItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 16,
  },
  permissionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionIconContainerActive: {
    backgroundColor: 'rgba(0, 224, 150, 0.2)',
  },
  permissionItemText: {
    flex: 1,
  },
  permissionItemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  permissionItemDescription: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
    marginTop: 4,
    lineHeight: 20,
  },
  permissionItemHint: {
    fontSize: 12,
    color: COLORS.gold,
    opacity: 0.9,
    marginTop: 6,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  permissionItemRight: {
    marginLeft: 12,
  },
  permissionEnableButton: {
    backgroundColor: COLORS.gold,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  permissionEnableButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.background,
  },
  primaryButtonDisabled: {
    opacity: 0.5,
  },
  devModeContainer: {
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
  },
  devModeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFC107',
    marginBottom: 8,
  },
  devModeSubtext: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.7,
    marginBottom: 4,
    lineHeight: 18,
  },
  // Tab Screen Styles
  budgetCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  budgetLabel: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
    fontWeight: '600',
    marginBottom: 16,
  },
  budgetAmount: {
    fontSize: 48,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 20,
    letterSpacing: -1,
  },
  budgetProgressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    marginTop: 8,
    marginBottom: 20,
    overflow: 'hidden',
  },
  budgetProgressFill: {
    height: '100%',
    backgroundColor: COLORS.greyDark,
    borderRadius: 2,
  },
  budgetProgressText: {
    fontSize: 12,
    color: COLORS.greyLight,
    textAlign: 'right',
  },
  budgetStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  budgetStatItem: {
    flex: 1,
  },
  budgetStatLabel: {
    fontSize: 13,
    color: COLORS.white,
    opacity: 0.8,
    marginBottom: 6,
    fontWeight: '500',
  },
  budgetStatValue: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  insightsCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  insightsCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  insightsCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    opacity: 0.9,
  },
  insightsContent: {
    gap: 12,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  insightsText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
    lineHeight: 20,
  },
  // Professional Header Styles
  professionalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
    paddingTop: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.purpleLight,
  },
  headerGreeting: {
    fontSize: 14,
    color: COLORS.greyLight,
    marginBottom: 2,
  },
  headerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerIconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.purple,
  },
  // Budget Card Enhanced Styles
  budgetCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  budgetProgressContainer: {
    marginBottom: 20,
  },
  budgetStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  // Overview Section Styles
  overviewSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 16,
    paddingLeft: 4,
  },
  overviewMatrix: {
    gap: 10,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  statCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statCardTitle: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.9,
    fontWeight: '600',
  },
  statCardContent: {
    flex: 1,
  },
  statCardAmount: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  statCardChange: {
    fontSize: 11,
    fontWeight: '600',
  },
  statCardSubtext: {
    fontSize: 11,
    color: COLORS.white,
    opacity: 0.7,
  },
  homeStatCardPurple: {
    borderColor: 'rgba(139, 92, 246, 0.3)',
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
  },
  homeStatCardOrange: {
    borderColor: 'rgba(255, 149, 0, 0.3)',
    backgroundColor: 'rgba(255, 149, 0, 0.12)',
  },
  homeStatCardBlue: {
    borderColor: 'rgba(0, 240, 255, 0.3)',
    backgroundColor: 'rgba(0, 240, 255, 0.12)',
  },
  // Summary Card Styles
  summarySection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
    justifyContent: 'space-between',
    minHeight: 140,
  },
  summaryCardGreen: {
    backgroundColor: 'rgba(0, 224, 150, 0.12)',
    borderColor: 'rgba(0, 224, 150, 0.4)',
  },
  summaryCardRed: {
    backgroundColor: 'rgba(255, 77, 77, 0.12)',
    borderColor: 'rgba(255, 77, 77, 0.4)',
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  summaryCardMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    justifyContent: 'center',
  },
  summaryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    fontWeight: '600',
  },
  summaryAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  // Insights Enhanced Styles
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  insightsIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(242, 201, 76, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Portfolio Card Styles
  portfolioCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  portfolioCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  portfolioCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    opacity: 0.9,
  },
  portfolioCardAmount: {
    fontSize: 40,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  portfolioCardSubtitle: {
    fontSize: 13,
    color: COLORS.white,
    opacity: 0.7,
    marginBottom: 16,
  },
  portfolioProgressContainer: {
    marginTop: 8,
  },
  portfolioProgressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    marginBottom: 8,
    overflow: 'hidden',
  },
  portfolioProgressFill: {
    height: '100%',
    backgroundColor: COLORS.gold,
    borderRadius: 2,
  },
  portfolioProgressText: {
    fontSize: 12,
    color: COLORS.greyLight,
  },
  // Primary Button Enhanced
  primaryButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  primaryButtonTextContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  vaultContainer: {
    flex: 1,
  },
  vaultContent: {
    padding: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  vaultTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.gold,
    marginBottom: 32,
  },
  vaultCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 28,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  vaultCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  vaultIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vaultCardHeaderText: {
    flex: 1,
  },
  vaultCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  vaultCardSubtitle: {
    fontSize: 13,
    color: COLORS.white,
    opacity: 0.7,
  },
  vaultCardFooter: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  vaultCardFooterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vaultCardFooterText: {
    fontSize: 13,
    color: COLORS.white,
    opacity: 0.7,
  },
  vaultCardAmount: {
    fontSize: 40,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  vaultCardSubtext: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.7,
  },
  historySection: {
    marginTop: 32,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 16,
  },
  historyItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  historyItemText: {
    fontSize: 16,
    color: COLORS.white,
    marginBottom: 4,
  },
  historyItemDate: {
    fontSize: 12,
    color: COLORS.grey,
  },
  adviceCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  adviceCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  adviceCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    opacity: 0.9,
  },
  adviceText: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
    lineHeight: 20,
  },
  blockedCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  blockedCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  blockedCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    opacity: 0.9,
  },
  blockedList: {
    gap: 12,
  },
  blockedItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  blockedItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  blockedItemText: {
    fontSize: 15,
    color: COLORS.white,
    opacity: 0.9,
  },
  blockedItemStatus: {
    fontSize: 13,
    color: COLORS.alertRed,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 77, 77, 0.15)',
    borderRadius: 8,
  },
  settingsContainer: {
    flex: 1,
  },
  settingsContent: {
    padding: 24,
    paddingTop: 60,
  },
  settingsTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.gold,
    marginBottom: 32,
  },
  settingsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingsCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 16,
  },
  settingsCardText: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
    marginBottom: 8,
  },
  settingsCardSubtext: {
    fontSize: 13,
    color: COLORS.greyLight,
    marginBottom: 16,
    lineHeight: 18,
  },
  apiKeyStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 224, 150, 0.15)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 224, 150, 0.3)',
  },
  apiKeyStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  apiKeyStatusText: {
    fontSize: 14,
    color: COLORS.successGreen,
    fontWeight: '600',
  },
  removeApiKeyButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  removeApiKeyText: {
    fontSize: 14,
    color: COLORS.alertRed,
    fontWeight: '600',
  },
  apiKeyInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
  },
  apiKeyInput: {
    flex: 1,
    paddingVertical: 12,
    color: COLORS.white,
    fontSize: 14,
  },
  eyeButton: {
    padding: 8,
  },
  personalityEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
});

