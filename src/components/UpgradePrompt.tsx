// src/components/UpgradePrompt.tsx
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { trackButtonClick, trackUpgradeClicked } from "@/lib/analytics";

interface UpgradePromptProps {
  message: string;
  onUpgrade: () => void;
  onDismiss: () => void;
}

export function UpgradePrompt({ message, onUpgrade, onDismiss }: UpgradePromptProps) {
  const [isHovering, setIsHovering] = useState(false);

  const handleUpgrade = () => {
    // Track button click
    trackButtonClick('upgrade_to_pro');
    
    // Track upgrade clicked
    trackUpgradeClicked('pro');
    
    onUpgrade();
  };

  const handleDismiss = () => {
    // Track button click
    trackButtonClick('dismiss_upgrade');
    
    onDismiss();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Unlock Pro Features</CardTitle>
          <CardDescription>Upgrade to EasyMinutes Pro</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700">{message}</p>
          <ul className="mt-4 space-y-2">
            <li className="flex items-center">
              <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Unlimited meeting minutes generation</span>
            </li>
            <li className="flex items-center">
              <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Save and organize your minutes</span>
            </li>
            <li className="flex items-center">
              <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Export to DOCX and PDF</span>
            </li>
            <li className="flex items-center">
              <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Audio transcription</span>
            </li>
          </ul>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-2">
          <Button 
            className="w-full sm:w-auto"
            onClick={handleUpgrade}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            Upgrade to Pro - $9.99/month
          </Button>
          <Button 
            variant="outline" 
            className="w-full sm:w-auto"
            onClick={handleDismiss}
          >
            Maybe Later
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}