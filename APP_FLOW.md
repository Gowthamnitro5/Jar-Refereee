# Jar Referee App Flow

## 📱 Complete Navigation Flow

### **Phase 1: Onboarding & Setup**

```
┌─────────────┐
│   Splash    │ (Auto-navigates after 2.5s)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│Onboarding 1│ → "The Problem" (UPI is faster than brain)
└──────┬──────┘
       │ Next
       ▼
┌─────────────┐
│Onboarding 2│ → "The Solution" (How Referee works)
└──────┬──────┘
       │ Next (Back available)
       ▼
┌─────────────┐
│Onboarding 3│ → "The Benefits" (Earn while you save)
└──────┬──────┘
       │ Get Started (Back available)
       ▼
┌─────────────┐
│ Permission  │ → Enable 3 permissions:
│   Screen    │   1. Accessibility Service
└──────┬──────┘   2. Overlay Permission
       │          3. Notification Access
       │ All 3 enabled
       ▼
┌─────────────┐
│  Contract   │ → Set Daily Limit & AI Persona
└──────┬──────┘    (Guardian or Roaster)
       │ Activate
       ▼
┌─────────────┐
│  MainTabs   │ → **Main App with 4 Tabs**
└─────────────┘
```

### **Phase 2: Main App (Tab Navigation)**

```
┌─────────────────────────────────────────────────────────┐
│                    MainTabs Navigator                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐│
│  │   Home   │  │  Vault   │  │AI Coach  │  │ Settings ││
│  │    🏠    │  │   🥇     │  │   🤖     │  │    ⚙️    ││
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘│
└─────────────────────────────────────────────────────────┘
```

#### **Tab 1: Home Tab** 🏠
- **Daily Budget Card**: Shows limit, spent, remaining
- **Quick Summary**: Freezes & Tax Paid stats
- **Quick Insights**: Savings achievements
- **Action Button**: "Start Shopping" → Triggers transaction demo

#### **Tab 2: Vault Tab** 🥇
- **Digital Gold**: Gold earned (mg)
- **Frozen Money**: Currently locked amounts
- **Tax Investments**: Auto-invested amounts
- **Recent History**: Transaction timeline

#### **Tab 3: Referee AI Tab** 🤖
- **Latest Roast**: Shareable roast card
- **AI Advice**: Personalized coaching
- **Blocked Transactions**: List of frozen transactions

#### **Tab 4: Settings Tab** ⚙️
- **Daily Spend Limit**: Edit limit
- **AI Persona**: Switch Guardian/Roaster
- **Freeze Duration**: View settings
- **Privacy Controls**: Info about data security

### **Phase 3: Transaction Flow (From Home Tab)**

```
┌─────────────┐
│  Home Tab   │
└──────┬──────┘
       │ "Start Shopping"
       ▼
┌─────────────┐
│TriggerOverlay│ → Shows shopping cart (Amazon/Myntra)
│              │   Auto-detects transaction
└──────┬───────┘   Auto-navigates after 1.5s
       │
       ▼
┌─────────────┐
│    Alert    │ → **RED CARD INTERVENTION**
│             │   - Red flash animation
│             │   - "FOUL PLAY!" warning
│             │   - Shows limit vs transaction
└──────┬──────┘
       │
       ├─────────────────┬─────────────────┐
       │                 │                 │
       ▼                 ▼                 ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│   Freeze    │   │    Chat     │   │  (Back to  │
│  (Earn Gold)│   │ (Negotiate) │   │   Home)    │
└──────┬──────┘   └──────┬──────┘   └─────────────┘
       │                 │
       │                 ▼
       │          ┌─────────────┐
       │          │  Tax Deal   │ → Penalty box with tax calculation
       │          └──────┬──────┘   Slider to pay tax
       │                 │
       │                 ▼
       │          ┌─────────────┐
       │          │   Unlock    │ → Success screen
       │          └──────┬──────┘   "Transaction Unlocked"
       │                 │
       │                 ▼
       │          ┌─────────────┐
       │          │  MainTabs   │ → Returns to Home
       │          └─────────────┘
       │
       ▼
┌─────────────┐
│ FreezeScreen│ → **The Ice Vault**
│             │   - Deep blue gradient
│             │   - 3D ice cube with amount
│             │   - Frost particles animation
│             │   - 24h countdown timer
└──────┬──────┘
       │
       ├─────────────────┐
       │                 │
       │ (24h later)     │ (Skip for demo)
       │                 │
       ▼                 ▼
┌─────────────┐   ┌─────────────┐
│    Thaw     │   │  MainTabs   │
│             │   └─────────────┘
│  - Melted   │
│    ice      │
│  - Invest   │
│    or Buy   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  MainTabs   │ → Returns to Home
└─────────────┘
```

## 🔄 Navigation Patterns

### **Stack Navigator (Onboarding & Flow)**
- **Splash** → **Onboarding1** → **Onboarding2** → **Onboarding3** → **Permission** → **Contract** → **MainTabs**
- **TriggerOverlay** → **Alert** → **ChatScreen** / **FreezeScreen**
- **ChatScreen** → **TaxDeal** → **Unlock** → **MainTabs**
- **FreezeScreen** → **Thaw** → **MainTabs**

### **Tab Navigator (Main App)**
- **HomeTab** (Default)
- **VaultTab**
- **RefereeAITab**
- **SettingsTab**

### **Cross-Navigation**
- From **HomeTab**: Can navigate to **TriggerOverlay** (via `getParent()`)
- From **Alert**: Can go to **FreezeScreen** or **ChatScreen**
- From **Unlock/Thaw**: Returns to **MainTabs** (Home)
- All flow screens return to **MainTabs** after completion

## 📊 Screen Summary

### **Onboarding Screens (3)**
1. **Onboarding1**: The Problem
2. **Onboarding2**: The Solution
3. **Onboarding3**: The Benefits

### **Setup Screens (2)**
4. **Permission**: Enable 3 permissions
5. **Contract**: Set limit & personality

### **Main App (4 Tabs)**
6. **HomeTab**: Daily budget & insights
7. **VaultTab**: Gold, frozen money, history
8. **RefereeAITab**: Roasts, advice, blocked transactions
9. **SettingsTab**: Configuration

### **Transaction Flow Screens (6)**
10. **TriggerOverlay**: Shopping cart detection
11. **Alert**: Red card intervention
12. **ChatScreen**: Negotiation with AI
13. **TaxDeal**: Pay tax to unlock
14. **Unlock**: Success screen
15. **FreezeScreen**: 24h freeze vault
16. **Thaw**: Unfreeze & invest options

## 🎯 Key User Journeys

### **Journey 1: First Time Setup**
```
Splash → Onboarding1 → Onboarding2 → Onboarding3 → 
Permission → Contract → MainTabs (Home)
```

### **Journey 2: Transaction Over Limit (Freeze Path)**
```
HomeTab → TriggerOverlay → Alert → FreezeScreen → 
Thaw → MainTabs (Home)
```

### **Journey 3: Transaction Over Limit (Negotiate Path)**
```
HomeTab → TriggerOverlay → Alert → ChatScreen → 
TaxDeal → Unlock → MainTabs (Home)
```

### **Journey 4: View Stats & Settings**
```
MainTabs → VaultTab (view gold/history)
MainTabs → RefereeAITab (view roasts)
MainTabs → SettingsTab (edit limit/persona)
```

## 🔑 Navigation Methods

- **`navigation.navigate()`**: Navigate to new screen
- **`navigation.replace()`**: Replace current screen (Splash → Onboarding)
- **`navigation.goBack()`**: Go back to previous screen
- **`navigation.getParent()?.navigate()`**: Navigate from tab to stack screen

## 📝 Notes

- **MainTabs** is the central hub after onboarding
- All transaction flows return to **MainTabs** (Home tab)
- Tab navigation is always available at bottom (except during onboarding/flow)
- Stack screens (Alert, Chat, etc.) overlay on top of tabs
- Settings can be accessed anytime via Settings tab


