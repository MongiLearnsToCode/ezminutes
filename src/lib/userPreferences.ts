// src/lib/userPreferences.ts
export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  fontFamily?: string;
  fontSize?: 'small' | 'medium' | 'large';
  notifications?: {
    email: boolean;
    inApp: boolean;
  };
  keyboardShortcuts?: boolean;
  autoSave?: boolean;
  exportFormat?: 'pdf' | 'word' | 'txt';
}

class UserPreferencesManager {
  private static readonly PREFERENCES_KEY = 'easyMinutesPreferences';
  private preferences: UserPreferences = {};

  constructor() {
    // Load preferences from localStorage on initialization
    this.loadPreferences();
  }

  /**
   * Load preferences from localStorage
   */
  private loadPreferences(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const savedPreferences = localStorage.getItem(UserPreferencesManager.PREFERENCES_KEY);
      if (savedPreferences) {
        this.preferences = JSON.parse(savedPreferences);
      } else {
        // Set default preferences
        this.preferences = {
          theme: 'system',
          fontFamily: 'sans',
          fontSize: 'medium',
          notifications: {
            email: true,
            inApp: true
          },
          keyboardShortcuts: true,
          autoSave: true,
          exportFormat: 'pdf'
        };
      }
    } catch (error) {
      console.error('Error loading user preferences:', error);
      // Set default preferences if loading fails
      this.preferences = {
        theme: 'system',
        fontFamily: 'sans',
        fontSize: 'medium',
        notifications: {
          email: true,
          inApp: true
        },
        keyboardShortcuts: true,
        autoSave: true,
        exportFormat: 'pdf'
      };
    }
  }

  /**
   * Save preferences to localStorage
   */
  private savePreferences(): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(UserPreferencesManager.PREFERENCES_KEY, JSON.stringify(this.preferences));
    } catch (error) {
      console.error('Error saving user preferences:', error);
    }
  }

  /**
   * Get all preferences
   * @returns User preferences
   */
  getPreferences(): UserPreferences {
    return { ...this.preferences };
  }

  /**
   * Get a specific preference
   * @param key - The preference key
   * @returns The preference value
   */
  getPreference<K extends keyof UserPreferences>(key: K): UserPreferences[K] {
    return this.preferences[key];
  }

  /**
   * Set a preference
   * @param key - The preference key
   * @param value - The preference value
   */
  setPreference<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]): void {
    this.preferences[key] = value;
    this.savePreferences();
  }

  /**
   * Update multiple preferences
   * @param updates - Object with preference updates
   */
  updatePreferences(updates: Partial<UserPreferences>): void {
    this.preferences = { ...this.preferences, ...updates };
    this.savePreferences();
  }

  /**
   * Reset preferences to default
   */
  resetPreferences(): void {
    this.preferences = {
      theme: 'system',
      fontFamily: 'sans',
      fontSize: 'medium',
      notifications: {
        email: true,
        inApp: true
      },
      keyboardShortcuts: true,
      autoSave: true,
      exportFormat: 'pdf'
    };
    this.savePreferences();
  }

  /**
   * Apply preferences to the UI
   */
  applyPreferences(): void {
    if (typeof document === 'undefined') return;
    
    // Apply font family
    if (this.preferences.fontFamily) {
      document.body.style.fontFamily = this.getFontFamilyValue(this.preferences.fontFamily);
    }
    
    // Apply font size
    if (this.preferences.fontSize) {
      document.body.classList.remove('text-small', 'text-medium', 'text-large');
      document.body.classList.add(`text-${this.preferences.fontSize}`);
    }
  }

  /**
   * Get CSS font family value for a font family name
   * @param fontFamily - The font family name
   * @returns CSS font family value
   */
  private getFontFamilyValue(fontFamily: string): string {
    switch (fontFamily) {
      case 'serif':
        return 'Georgia, serif';
      case 'mono':
        return 'Monaco, monospace';
      default:
        return 'system-ui, sans-serif';
    }
  }
}

// Export singleton instance
export const userPreferencesManager = new UserPreferencesManager();

// Convenience functions
export function getUserPreferences(): UserPreferences {
  return userPreferencesManager.getPreferences();
}

export function getUserPreference<K extends keyof UserPreferences>(key: K): UserPreferences[K] {
  return userPreferencesManager.getPreference(key);
}

export function setUserPreference<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]): void {
  userPreferencesManager.setPreference(key, value);
}

export function updateUserPreferences(updates: Partial<UserPreferences>): void {
  userPreferencesManager.updatePreferences(updates);
}

export function resetUserPreferences(): void {
  userPreferencesManager.resetPreferences();
}

export function applyUserPreferences(): void {
  userPreferencesManager.applyPreferences();
}