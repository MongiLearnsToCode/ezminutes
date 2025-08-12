"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  const [meetingInput, setMeetingInput] = useState("");

  const handleGenerate = () => {
    // Placeholder for generation logic
    console.log("Generating minutes for:", meetingInput);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">EasyMinutes</h1>
          <p className="text-lg text-gray-600">
            Transform your meeting chaos into professional minutes in under 2 minutes
          </p>
        </header>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Meeting Input</CardTitle>
            <CardDescription>
              Paste your messy meeting notes below and let AI magic happen
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Paste your meeting notes here...&#10;&#10;Example:&#10;09:00 AM - Team standup&#10;John: Working on the login feature&#10;Sarah: Need to review the marketing materials&#10;Decision: Launch delayed to next Friday&#10;Action items:&#10;- John: Finish login by Thursday&#10;- Sarah: Share materials by Wednesday"
              value={meetingInput}
              onChange={(e) => setMeetingInput(e.target.value)}
              className="min-h-[200px] mb-4"
            />
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                Pro tip: Include names, decisions, and action items for best results
              </div>
              <Button onClick={handleGenerate} size="lg">
                Generate Minutes
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-lg mb-2 text-blue-600">Speed Magic</h3>
            <p className="text-gray-600">10-second generation of structured minutes from chaotic notes</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-lg mb-2 text-blue-600">Intelligence Magic</h3>
            <p className="text-gray-600">Automatically identifies and formats action items with assignees</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-lg mb-2 text-blue-600">Professional Magic</h3>
            <p className="text-gray-600">Transforms casual conversation into executive-level documentation</p>
          </div>
        </div>

        <div className="text-center text-gray-500 text-sm">
          <p>No signup required. Start transforming your meetings immediately.</p>
        </div>
      </div>
    </div>
  );
}
