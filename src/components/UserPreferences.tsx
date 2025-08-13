// src/components/UserPreferences.tsx
"use client";

import { useState, useEffect } from "react";
import { 
  getUserPreferences, 
  updateUserPreferences, 
  resetUserPreferences,
  type UserPreferences
} from "@/lib/userPreferences";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function UserPreferences() {
  const [preferences, setPreferences] = useState(getUserPreferences());
  const [isSaving, setIsSaving] = useState(false);

  // Update preferences when they change in the manager
  useEffect(() => {
    const handlePreferencesChange = () => {
      setPreferences(getUserPreferences());
    };

    // In a real implementation, we would listen for changes
    // For now, we'll just set the initial state
    setPreferences(getUserPreferences());
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      updateUserPreferences(preferences);
      // Show success message
    } catch (error) {
      console.error('Error saving preferences:', error);
      // Show error message
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all preferences to default?')) {
      resetUserPreferences();
      setPreferences(getUserPreferences());
    }
  };

  const handleThemeChange = (value: string) => {
    setPreferences(prev => ({
      ...prev,
      theme: value as any
    }));
  };

  const handleFontFamilyChange = (value: string) => {
    setPreferences(prev => ({
      ...prev,
      fontFamily: value
    }));
  };

  const handleFontSizeChange = (value: string) => {
    setPreferences(prev => ({
      ...prev,
      fontSize: value as any
    }));
  };

  const handleExportFormatChange = (value: string) => {
    setPreferences(prev => ({
      ...prev,
      exportFormat: value as any
    }));
  };

  const handleNotificationChange = (type: 'email' | 'inApp') => {
    setPreferences(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications!,
        [type]: !prev.notifications![type]
      }
    }));
  };

  const handleToggleChange = (key: keyof UserPreferences) => {
    setPreferences(prev => ({
      ...prev,
      [key]: !prev[key as keyof UserPreferences]
    }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Preferences</CardTitle>
        <CardDescription>
          Customize your EasyMinutes experience
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="theme">Theme</Label>
            <Select value={preferences.theme} onValueChange={handleThemeChange}>
              <SelectTrigger id="theme">
                <SelectValue placeholder="Select theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="font-family">Font Family</Label>
            <Select value={preferences.fontFamily} onValueChange={handleFontFamilyChange}>
              <SelectTrigger id="font-family">
                <SelectValue placeholder="Select font family" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sans">Sans Serif</SelectItem>
                <SelectItem value="serif">Serif</SelectItem>
                <SelectItem value="mono">Monospace</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="font-size">Font Size</Label>
            <Select value={preferences.fontSize} onValueChange={handleFontSizeChange}>
              <SelectTrigger id="font-size">
                <SelectValue placeholder="Select font size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="export-format">Default Export Format</Label>
            <Select value={preferences.exportFormat} onValueChange={handleExportFormatChange}>
              <SelectTrigger id="export-format">
                <SelectValue placeholder="Select export format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="word">Word (.docx)</SelectItem>
                <SelectItem value="txt">Text (.txt)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Email Notifications</Label>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Receive email notifications for important updates
              </p>
            </div>
            <Switch
              checked={preferences.notifications?.email}
              onCheckedChange={() => handleNotificationChange('email')}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>In-App Notifications</Label>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Show notifications within the application
              </p>
            </div>
            <Switch
              checked={preferences.notifications?.inApp}
              onCheckedChange={() => handleNotificationChange('inApp')}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Keyboard Shortcuts</Label>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Enable keyboard shortcuts for faster navigation
              </p>
            </div>
            <Switch
              checked={preferences.keyboardShortcuts}
              onCheckedChange={() => handleToggleChange('keyboardShortcuts')}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Auto Save</Label>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Automatically save your minutes as you work
              </p>
            </div>
            <Switch
              checked={preferences.autoSave}
              onCheckedChange={() => handleToggleChange('autoSave')}
            />
          </div>
        </div>

        <div className="flex space-x-2">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Preferences'}
          </Button>
          <Button variant="outline" onClick={handleReset}>
            Reset to Defaults
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}