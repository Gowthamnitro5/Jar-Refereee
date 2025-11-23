import AsyncStorage from '@react-native-async-storage/async-storage';

// Database Keys
const KEYS = {
  USER_SETTINGS: '@jarreferee:user_settings',
  TRANSACTIONS: '@jarreferee:transactions',
  STATS: '@jarreferee:stats',
};

// Types
export interface UserSettings {
  dailyLimit: number;
  personality: 'guardian' | 'roaster';
}

export interface Transaction {
  id: string;
  amount: number;
  merchant: string;
  timestamp: number;
  status: 'frozen' | 'paid' | 'cancelled';
  tax?: number;
}

export interface Stats {
  saves: number;
  fouls: number;
  goldEarned: number;
  totalSaved: number;
  totalTaxPaid: number;
}

// Default values
const DEFAULT_SETTINGS: UserSettings = {
  dailyLimit: 2000,
  personality: 'roaster',
};

const DEFAULT_STATS: Stats = {
  saves: 3,
  fouls: 2,
  goldEarned: 5,
  totalSaved: 10500,
  totalTaxPaid: 700,
};

// User Settings
export const UserSettingsDB = {
  async get(): Promise<UserSettings> {
    try {
      const data = await AsyncStorage.getItem(KEYS.USER_SETTINGS);
      return data ? JSON.parse(data) : DEFAULT_SETTINGS;
    } catch (error) {
      console.error('Error loading user settings:', error);
      return DEFAULT_SETTINGS;
    }
  },

  async save(settings: UserSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER_SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving user settings:', error);
    }
  },

  async update(updates: Partial<UserSettings>): Promise<UserSettings> {
    const current = await this.get();
    const updated = { ...current, ...updates };
    await this.save(updated);
    return updated;
  },
};

// Transactions
export const TransactionsDB = {
  async getAll(): Promise<Transaction[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading transactions:', error);
      return [];
    }
  },

  async add(transaction: Transaction): Promise<void> {
    try {
      const transactions = await this.getAll();
      transactions.push(transaction);
      await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  },

  async update(id: string, updates: Partial<Transaction>): Promise<void> {
    try {
      const transactions = await this.getAll();
      const index = transactions.findIndex((t) => t.id === id);
      if (index !== -1) {
        transactions[index] = { ...transactions[index], ...updates };
        await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
      }
    } catch (error) {
      console.error('Error updating transaction:', error);
    }
  },
};

// Stats
export const StatsDB = {
  async get(): Promise<Stats> {
    try {
      const data = await AsyncStorage.getItem(KEYS.STATS);
      return data ? JSON.parse(data) : DEFAULT_STATS;
    } catch (error) {
      console.error('Error loading stats:', error);
      return DEFAULT_STATS;
    }
  },

  async save(stats: Stats): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.STATS, JSON.stringify(stats));
    } catch (error) {
      console.error('Error saving stats:', error);
    }
  },

  async update(updates: Partial<Stats>): Promise<Stats> {
    const current = await this.get();
    const updated = { ...current, ...updates };
    await this.save(updated);
    return updated;
  },

  async incrementSave(amount: number): Promise<Stats> {
    const stats = await this.get();
    return await this.update({
      saves: stats.saves + 1,
      totalSaved: stats.totalSaved + amount,
      goldEarned: stats.goldEarned + 5,
    });
  },

  async incrementFoul(tax: number): Promise<Stats> {
    const stats = await this.get();
    return await this.update({
      fouls: stats.fouls + 1,
      totalTaxPaid: stats.totalTaxPaid + tax,
    });
  },
};

// Initialize database on app start
export const initializeDatabase = async (): Promise<void> => {
  try {
    // Ensure default values exist
    const settings = await UserSettingsDB.get();
    if (!settings) {
      await UserSettingsDB.save(DEFAULT_SETTINGS);
    }

    const stats = await StatsDB.get();
    if (!stats) {
      await StatsDB.save(DEFAULT_STATS);
    }
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};



