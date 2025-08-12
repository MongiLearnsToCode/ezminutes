"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface MinutesDisplayProps {
  minutes: any; // We'll define a proper type later
  isEditing: boolean;
  onEditToggle: () => void;
}

export function MinutesDisplay({ minutes, isEditing, onEditToggle }: MinutesDisplayProps) {
  // For now, we'll display a placeholder
  // In the future, this will display the actual generated minutes
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Generated Minutes</CardTitle>
          <CardDescription>Your professional meeting minutes</CardDescription>
        </div>
        <button
          onClick={onEditToggle}
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          {isEditing ? "Preview" : "Edit"}
        </button>
      </CardHeader>
      <CardContent>
        <div className="prose max-w-none">
          {minutes ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Meeting Title</h3>
              <p className="text-gray-700">This is where the generated minutes will appear.</p>
              
              <h4 className="text-md font-semibold">Attendees</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>John Doe</li>
                <li>Sarah Smith</li>
              </ul>
              
              <h4 className="text-md font-semibold">Key Discussion Points</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Project status update</li>
                <li>Upcoming deadlines</li>
              </ul>
              
              <h4 className="text-md font-semibold">Action Items</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>John: Complete frontend implementation by Friday</li>
                <li>Sarah: Prepare marketing materials by Wednesday</li>
              </ul>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Minutes will appear here after generation</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}