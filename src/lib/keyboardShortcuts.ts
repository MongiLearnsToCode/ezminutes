// src/lib/keyboardShortcuts.ts
export interface KeyboardShortcut {
  id: string;
  name: string;
  description: string;
  key: string;
  modifiers?: string[]; // e.g., ['Ctrl', 'Shift']
  enabled: boolean;
  action: () => void;
}

class KeyboardShortcutsManager {
  private shortcuts: Map<string, KeyboardShortcut> = new Map();
  private activeElement: Element | null = null;

  constructor() {
    // Bind event listeners
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.handleKeyDown.bind(this));
      window.addEventListener('focusin', this.handleFocusIn.bind(this));
      window.addEventListener('focusout', this.handleFocusOut.bind(this));
    }
  }

  /**
   * Register a keyboard shortcut
   * @param shortcut - The keyboard shortcut configuration
   */
  registerShortcut(shortcut: KeyboardShortcut): void {
    this.shortcuts.set(shortcut.id, shortcut);
  }

  /**
   * Unregister a keyboard shortcut
   * @param id - The shortcut ID
   */
  unregisterShortcut(id: string): void {
    this.shortcuts.delete(id);
  }

  /**
   * Enable a keyboard shortcut
   * @param id - The shortcut ID
   */
  enableShortcut(id: string): void {
    const shortcut = this.shortcuts.get(id);
    if (shortcut) {
      shortcut.enabled = true;
      this.shortcuts.set(id, shortcut);
    }
  }

  /**
   * Disable a keyboard shortcut
   * @param id - The shortcut ID
   */
  disableShortcut(id: string): void {
    const shortcut = this.shortcuts.get(id);
    if (shortcut) {
      shortcut.enabled = false;
      this.shortcuts.set(id, shortcut);
    }
  }

  /**
   * Get all registered shortcuts
   * @returns Array of all shortcuts
   */
  getAllShortcuts(): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values());
  }

  /**
   * Get enabled shortcuts
   * @returns Array of enabled shortcuts
   */
  getEnabledShortcuts(): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values()).filter(shortcut => shortcut.enabled);
  }

  /**
   * Handle keydown events
   * @param event - The keyboard event
   */
  private handleKeyDown(event: KeyboardEvent): void {
    // Don't handle shortcuts when typing in input fields
    if (this.shouldIgnoreEvent(event)) {
      return;
    }

    // Find matching shortcut
    const matchingShortcut = this.findMatchingShortcut(event);
    
    if (matchingShortcut && matchingShortcut.enabled) {
      event.preventDefault();
      matchingShortcut.action();
    }
  }

  /**
   * Handle focusin events
   * @param event - The focus event
   */
  private handleFocusIn(event: FocusEvent): void {
    this.activeElement = event.target as Element;
  }

  /**
   * Handle focusout events
   */
  private handleFocusOut(): void {
    this.activeElement = null;
  }

  /**
   * Check if we should ignore the keyboard event
   * @param event - The keyboard event
   * @returns Boolean indicating if event should be ignored
   */
  private shouldIgnoreEvent(event: KeyboardEvent): boolean {
    // Ignore if we're typing in an input, textarea, or contenteditable element
    if (this.activeElement) {
      const tagName = this.activeElement.tagName.toLowerCase();
      if (tagName === 'input' || tagName === 'textarea') {
        return true;
      }
      
      if (this.activeElement.hasAttribute('contenteditable')) {
        return true;
      }
    }
    
    // Ignore if modifier keys are pressed (except the ones we're listening for)
    const modifiers = ['Alt', 'Control', 'Meta', 'Shift'];
    for (const modifier of modifiers) {
      if (event.getModifierState(modifier) && 
          !(this.findMatchingShortcut(event)?.modifiers?.includes(modifier))) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Find a matching shortcut for the keyboard event
   * @param event - The keyboard event
   * @returns The matching shortcut or undefined
   */
  private findMatchingShortcut(event: KeyboardEvent): KeyboardShortcut | undefined {
    for (const shortcut of this.shortcuts.values()) {
      // Check if the key matches
      if (shortcut.key.toLowerCase() !== event.key.toLowerCase()) {
        continue;
      }
      
      // Check if modifiers match
      const requiredModifiers = shortcut.modifiers || [];
      const hasRequiredModifiers = requiredModifiers.every(mod => 
        event.getModifierState(mod)
      );
      const hasNoExtraModifiers = modifiersMatchExactly(event, requiredModifiers);
      
      if (hasRequiredModifiers && hasNoExtraModifiers) {
        return shortcut;
      }
    }
    
    return undefined;
  }
}

// Helper function to check if modifiers match exactly
function modifiersMatchExactly(event: KeyboardEvent, requiredModifiers: string[]): boolean {
  const allModifiers = ['Alt', 'Control', 'Meta', 'Shift'];
  for (const modifier of allModifiers) {
    const isPressed = event.getModifierState(modifier);
    const isRequired = requiredModifiers.includes(modifier);
    
    if (isPressed !== isRequired) {
      return false;
    }
  }
  
  return true;
}

// Export singleton instance
export const keyboardShortcutsManager = new KeyboardShortcutsManager();

// Predefined shortcuts
export const PREDEFINED_SHORTCUTS: KeyboardShortcut[] = [
  {
    id: 'generate-minutes',
    name: 'Generate Minutes',
    description: 'Generate meeting minutes from current input',
    key: 'Enter',
    modifiers: ['Ctrl'],
    enabled: true,
    action: () => {
      // In a real implementation, this would trigger the generate action
      console.log('Generate minutes shortcut triggered');
    }
  },
  {
    id: 'record-audio',
    name: 'Record Audio',
    description: 'Start/stop audio recording',
    key: 'R',
    modifiers: ['Ctrl', 'Shift'],
    enabled: true,
    action: () => {
      // In a real implementation, this would toggle audio recording
      console.log('Record audio shortcut triggered');
    }
  },
  {
    id: 'clear-input',
    name: 'Clear Input',
    description: 'Clear all input fields',
    key: 'Delete',
    modifiers: ['Ctrl', 'Shift'],
    enabled: true,
    action: () => {
      // In a real implementation, this would clear the input
      console.log('Clear input shortcut triggered');
    }
  },
  {
    id: 'toggle-edit-mode',
    name: 'Toggle Edit Mode',
    description: 'Switch between input and edit modes',
    key: 'E',
    modifiers: ['Ctrl'],
    enabled: true,
    action: () => {
      // In a real implementation, this would toggle edit mode
      console.log('Toggle edit mode shortcut triggered');
    }
  },
  {
    id: 'export-minutes',
    name: 'Export Minutes',
    description: 'Export the current minutes',
    key: 'S',
    modifiers: ['Ctrl'],
    enabled: true,
    action: () => {
      // In a real implementation, this would trigger export
      console.log('Export minutes shortcut triggered');
    }
  }
];

// Initialize predefined shortcuts
for (const shortcut of PREDEFINED_SHORTCUTS) {
  keyboardShortcutsManager.registerShortcut(shortcut);
}

// Convenience functions
export function registerShortcut(shortcut: KeyboardShortcut): void {
  keyboardShortcutsManager.registerShortcut(shortcut);
}

export function unregisterShortcut(id: string): void {
  keyboardShortcutsManager.unregisterShortcut(id);
}

export function getKeyboardShortcuts(): KeyboardShortcut[] {
  return keyboardShortcutsManager.getEnabledShortcuts();
}