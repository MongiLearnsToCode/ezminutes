"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pencil, Eye } from "lucide-react";
import { EditableSection } from "@/components/EditableSection";
import { useState } from "react";

interface MinutesDisplayProps {
  minutes: any;
  isEditing: boolean;
  onEditToggle: () => void;
  onUpdateMinutes: (updatedMinutes: any) => void;
}

export function MinutesDisplay({ minutes, isEditing, onEditToggle, onUpdateMinutes }: MinutesDisplayProps) {
  const [editableMinutes, setEditableMinutes] = useState(minutes);

  const handleSaveSection = (section: string, content: any) => {
    const updatedMinutes = { ...editableMinutes, [section]: content };
    setEditableMinutes(updatedMinutes);
    onUpdateMinutes(updatedMinutes);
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

  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between bg-gray-50 border-b border-gray-200">
        <div>
          <CardTitle className="text-2xl font-bold text-gray-800">{currentMinutes.title}</CardTitle>
          <CardDescription className="text-gray-600">Date: {currentMinutes.date}</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onEditToggle}>
          {isEditing ? <Eye className="mr-2 h-4 w-4" /> : <Pencil className="mr-2 h-4 w-4" />}
          {isEditing ? "Preview" : "Edit"}
        </Button>
      </CardHeader>
      <CardContent className="p-6">
        <div className="prose max-w-none">
          {/* Attendees Section */}
          <EditableSection
            title="Attendees"
            content={currentMinutes.attendees || []}
            type="list"
            onSave={(content) => handleSaveSection("attendees", content)}
          />

          {/* Agenda Section */}
          <EditableSection
            title="Agenda"
            content={currentMinutes.agenda || []}
            type="list"
            onSave={(content) => handleSaveSection("agenda", content)}
          />

          {/* Discussion Points Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 mb-3">
              Discussion Points
            </h3>
            {currentMinutes.discussion && currentMinutes.discussion.length > 0 ? (
              <div className="space-y-4">
                {currentMinutes.discussion.map((point: any, index: number) => (
                  <div key={index} className="ml-2">
                    <h4 className="font-medium text-gray-800">{point.topic}</h4>
                    <p className="text-gray-700 ml-2">{point.summary}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 italic">No discussion points specified</p>
            )}
          </div>

          {/* Action Items Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 mb-3">
              Action Items
            </h3>
            {currentMinutes.actionItems && currentMinutes.actionItems.length > 0 ? (
              <ul className="list-disc pl-5 space-y-2">
                {currentMinutes.actionItems.map((item: any, index: number) => (
                  <li key={index} className="text-gray-700 p-2 bg-blue-50 rounded border border-blue-100">
                    <span className="font-semibold text-blue-700">{item.assignee}</span>: {item.task}
                    {item.deadline && <span className="text-gray-600 ml-2"> (Deadline: {item.deadline})</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 italic">No action items specified</p>
            )}
          </div>

          {/* Decisions Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 mb-3">
              Decisions
            </h3>
            {currentMinutes.decisions && currentMinutes.decisions.length > 0 ? (
              <ul className="list-disc pl-5 space-y-2">
                {currentMinutes.decisions.map((decision: any, index: number) => (
                  <li key={index} className="text-gray-700 p-2 bg-green-50 rounded border border-green-100">
                    {decision.description} <span className="text-gray-600">(Made by: {decision.madeBy} on {decision.date})</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 italic">No decisions specified</p>
            )}
          </div>

          {/* Next Steps Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 mb-3">
              Next Steps
            </h3>
            {currentMinutes.nextSteps && currentMinutes.nextSteps.length > 0 ? (
              <ul className="list-disc pl-5 space-y-2">
                {currentMinutes.nextSteps.map((step: any, index: number) => (
                  <li key={index} className="text-gray-700 p-2 bg-purple-50 rounded border border-purple-100">
                    <span className="font-semibold text-purple-700">{step.owner}</span>: {step.description}
                    {step.deadline && <span className="text-gray-600 ml-2"> (Deadline: {step.deadline})</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 italic">No next steps specified</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}