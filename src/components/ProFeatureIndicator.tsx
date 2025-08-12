// src/components/ProFeatureIndicator.tsx
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProFeatureIndicatorProps {
  featureName: string;
  onUpgradeClick: () => void;
}

export function ProFeatureIndicator({ featureName, onUpgradeClick }: ProFeatureIndicatorProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-md">
      <div className="flex items-center">
        <Lock className="h-5 w-5 text-yellow-600 mr-2" />
        <span className="text-yellow-800">
          <span className="font-medium">{featureName}</span> is a Pro feature
        </span>
      </div>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={onUpgradeClick}
        className="text-yellow-700 border-yellow-300 hover:bg-yellow-100"
      >
        Upgrade to Pro
      </Button>
    </div>
  );
}