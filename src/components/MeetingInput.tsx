"use client";

import { FileUpload } from "@/components/FileUpload";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { trackButtonClick } from "@/lib/analytics";

interface MeetingInputProps {
  textInput: string;
  uploadedFile: File | null;
  isProcessing: boolean;
  onTextInputChange: (text: string) => void;
  onFileUpload: (file: File) => void;
  onFileRemove: () => void;
  onGenerate: () => void;
}

export function MeetingInput({
  textInput,
  uploadedFile,
  isProcessing,
  onTextInputChange,
  onFileUpload,
  onFileRemove,
  onGenerate,
}: MeetingInputProps) {
  const handleGenerateClick = () => {
    // Track button click
    trackButtonClick('generate_minutes');
    
    onGenerate();
  };

  return (
    <div className="space-y-6">
      <FileUpload 
        onFileUpload={onFileUpload} 
        onFileRemove={onFileRemove} 
        uploadedFile={uploadedFile} 
      />
      <Textarea
        placeholder="Paste your meeting notes here...&#10;&#10;Example:&#10;09:00 AM - Team standup&#10;John: Working on the login feature&#10;Sarah: Need to review the marketing materials&#10;Decision: Launch delayed to next Friday&#10;Action items:&#10;- John: Finish login by Thursday&#10;- Sarah: Share materials by Wednesday"
        value={textInput}
        onChange={(e) => onTextInputChange(e.target.value)}
        className="min-h-[200px]"
        disabled={isProcessing}
      />
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-500">
          Pro tip: Include names, decisions, and action items for best results
        </div>
        <Button 
          onClick={handleGenerateClick} 
          size="lg"
          disabled={isProcessing || (!textInput && !uploadedFile)}
        >
          Generate Minutes
        </Button>
      </div>
    </div>
  );
}