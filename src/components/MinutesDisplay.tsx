"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pencil, Eye, Plus, Trash2, Save, Download, Mic } from "lucide-react";
import { EditableSection } from "@/components/EditableSection";
import { ProFeatureIndicator } from "@/components/ProFeatureIndicator";
import { useState } from "react";
import { trackButtonClick, trackMinutesEdited, trackMinutesExported } from "@/lib/analytics";

interface MinutesDisplayProps {
  minutes: any;
  isEditing: boolean;
  onEditToggle: () => void;
  onUpdateMinutes: (updatedMinutes: any) => void;
  isProUser: boolean;
  onUpgradeClick: () => void;
}

export function MinutesDisplay({ 
  minutes, 
  isEditing, 
  onEditToggle, 
  onUpdateMinutes, 
  isProUser,
  onUpgradeClick
}: MinutesDisplayProps) {
  const [editableMinutes, setEditableMinutes] = useState(minutes);

  const handleSaveSection = (section: string, content: any) => {
    // Track button click
    trackButtonClick('save_section');
    
    const updatedMinutes = { ...editableMinutes, [section]: content };
    setEditableMinutes(updatedMinutes);
    onUpdateMinutes(updatedMinutes);
    
    // Track minutes edited
    trackMinutesEdited('minutes-id');
  };

  const handleAddSection = (section: string) => {
    // Track button click
    trackButtonClick('add_section');
    
    const updatedMinutes = { ...editableMinutes };
    
    switch (section) {
      case "attendees":
        updatedMinutes.attendees = [...(updatedMinutes.attendees || []), ""];
        break;
      case "agenda":
        updatedMinutes.agenda = [...(updatedMinutes.agenda || []), ""];
        break;
      case "discussion":
        updatedMinutes.discussion = [
          ...(updatedMinutes.discussion || []), 
          { topic: "", summary: "" }
        ];
        break;
      case "actionItems":
        updatedMinutes.actionItems = [
          ...(updatedMinutes.actionItems || []), 
          { assignee: "", task: "", deadline: "" }
        ];
        break;
      case "decisions":
        updatedMinutes.decisions = [
          ...(updatedMinutes.decisions || []), 
          { description: "", madeBy: "", date: "" }
        ];
        break;
      case "nextSteps":
        updatedMinutes.nextSteps = [
          ...(updatedMinutes.nextSteps || []), 
          { description: "", owner: "", deadline: "" }
        ];
        break;
      default:
        break;
    }
    
    setEditableMinutes(updatedMinutes);
    onUpdateMinutes(updatedMinutes);
  };

  const handleRemoveSection = (section: string) => {
    // Track button click
    trackButtonClick('remove_section');
    
    const updatedMinutes = { ...editableMinutes };
    delete updatedMinutes[section];
    setEditableMinutes(updatedMinutes);
    onUpdateMinutes(updatedMinutes);
  };

  // Handle save minutes (Pro feature)
  const handleSaveMinutes = () => {
    // Track button click
    trackButtonClick('save_minutes');
    
    if (!isProUser) {
      onUpgradeClick();
      return;
    }
    
    // In a real implementation, this would save the minutes to the user's account
    console.log("Saving minutes to account...");
    alert("Minutes saved to your account!");
  };

  // Handle export minutes (Pro feature)
  const handleExportMinutes = (format: "pdf" | "docx") => {
    // Track button click
    trackButtonClick(`export_${format}`);
    
    if (!isProUser) {
      onUpgradeClick();
      return;
    }
    
    // Track minutes exported
    trackMinutesExported(format);
    
    // In a real implementation, this would export the minutes in the specified format
    console.log(`Exporting minutes as ${format}...`);
    alert(`Minutes exported as ${format.toUpperCase()}!`);
  };

  // Handle audio transcription (Pro feature)
  const handleAudioTranscription = () => {
    // Track button click
    trackButtonClick('audio_transcription');
    
    if (!isProUser) {
      onUpgradeClick();
      return;
    }
    
    // In a real implementation, this would open the audio transcription feature
    console.log("Opening audio transcription...");
    alert("Audio transcription feature opened!");
  };

  if (!minutes) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Generated Minutes</CardTitle>
            <CardDescription>Your professional meeting minutes</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={onEditToggle}>
            {isEditing ? <Eye className="mr-2 h-4 w-4" /> : <Pencil className="mr-2 h-4 w-4" />}
            {isEditing ? "Preview" : "Edit"}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <p>Minutes will appear here after generation</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentMinutes = isEditing ? editableMinutes : minutes;

  // Function to highlight assignees in action items
  const highlightAssignees = (text: string) => {
    // Simple regex to match assignees (words followed by a colon)
    return text.replace(/(\w+):/g, '<span class="font-semibold text-blue-700">$1</span>:');
  };

  // Function to highlight key decision indicators
  const highlightDecisions = (text: string) => {
    // Simple regex to match decision indicators
    const decisionKeywords = ['decided', 'agreed', 'resolved', 'approved', 'confirmed'];
    const regex = new RegExp(`\\b(${decisionKeywords.join('|')})\\b`, 'gi');
    return text.replace(regex, '<span class="font-semibold text-green-700">$1</span>');
  };

  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between bg-gray-50 border-b border-gray-200">
        <div>
          <CardTitle className="text-2xl font-bold text-gray-800">{currentMinutes.title}</CardTitle>
          <CardDescription className="text-gray-600">Date: {currentMinutes.date}</CardDescription>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleExportMinutes("pdf")}
            disabled={isEditing}
          >
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleExportMinutes("docx")}
            disabled={isEditing}
          >
            <Download className="mr-2 h-4 w-4" />
            Export DOCX
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSaveMinutes}
            disabled={isEditing}
          >
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
          <Button variant="outline" size="sm" onClick={onEditToggle}>
            {isEditing ? <Eye className="mr-2 h-4 w-4" /> : <Pencil className="mr-2 h-4 w-4" />}
            {isEditing ? "Preview" : "Edit"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {/* Pro Feature Indicators */}
        {!isProUser && (
          <div className="mb-6 space-y-3">
            <ProFeatureIndicator 
              featureName="Save minutes to your account" 
              onUpgradeClick={onUpgradeClick} 
            />
            <ProFeatureIndicator 
              featureName="Export minutes as PDF or DOCX" 
              onUpgradeClick={onUpgradeClick} 
            />
            <ProFeatureIndicator 
              featureName="Audio transcription" 
              onUpgradeClick={onUpgradeClick} 
            />
          </div>
        )}
        
        {/* Audio Transcription Button */}
        <div className="mb-6">
          <Button 
            variant="outline" 
            className="w-full"
            onClick={handleAudioTranscription}
          >
            <Mic className="mr-2 h-4 w-4" />
            Transcribe Audio Recording
          </Button>
        </div>

        <div className="prose max-w-none">
          {/* Attendees Section */}
          <EditableSection
            title="Attendees"
            content={currentMinutes.attendees || []}
            type="list"
            onSave={(content) => handleSaveSection("attendees", content)}
            onAddItem={() => handleAddSection("attendees")}
            onRemoveSection={() => handleRemoveSection("attendees")}
            canRemoveSection={true}
          />

          {/* Agenda Section */}
          <EditableSection
            title="Agenda"
            content={currentMinutes.agenda || []}
            type="list"
            onSave={(content) => handleSaveSection("agenda", content)}
            onAddItem={() => handleAddSection("agenda")}
            onRemoveSection={() => handleRemoveSection("agenda")}
            canRemoveSection={true}
          />

          {/* Discussion Points Section */}
          <EditableSection
            title="Discussion Points"
            content={currentMinutes.discussion || []}
            type="complex-list"
            onSave={(content) => handleSaveSection("discussion", content)}
            onAddItem={() => handleAddSection("discussion")}
            onRemoveSection={() => handleRemoveSection("discussion")}
            canRemoveSection={true}
          />

          {/* Action Items Section with Highlighting */}
          <EditableSection
            title="Action Items"
            content={currentMinutes.actionItems || []}
            type="complex-list"
            onSave={(content) => handleSaveSection("actionItems", content)}
            onAddItem={() => handleAddSection("actionItems")}
            onRemoveSection={() => handleRemoveSection("actionItems")}
            canRemoveSection={true}
          />

          {/* Decisions Section with Highlighting */}
          <EditableSection
            title="Decisions"
            content={currentMinutes.decisions || []}
            type="complex-list"
            onSave={(content) => handleSaveSection("decisions", content)}
            onAddItem={() => handleAddSection("decisions")}
            onRemoveSection={() => handleRemoveSection("decisions")}
            canRemoveSection={true}
          />

          {/* Next Steps Section */}
          <EditableSection
            title="Next Steps"
            content={currentMinutes.nextSteps || []}
            type="complex-list"
            onSave={(content) => handleSaveSection("nextSteps", content)}
            onAddItem={() => handleAddSection("nextSteps")}
            onRemoveSection={() => handleRemoveSection("nextSteps")}
            canRemoveSection={true}
          />
        </div>
      </CardContent>
    </Card>
  );
}