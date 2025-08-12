"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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
        <Button variant="outline" size="sm" onClick={onEditToggle}>
          {isEditing ? "Preview" : "Edit"}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="prose max-w-none">
          {minutes ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold">{minutes.title}</h3>
                <p className="text-gray-600">Date: {minutes.date}</p>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold">Attendees</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {minutes.attendees && minutes.attendees.length > 0 ? (
                    minutes.attendees.map((attendee: string, index: number) => (
                      <li key={index}>{attendee}</li>
                    ))
                  ) : (
                    <li className="text-gray-500">No attendees specified</li>
                  )}
                </ul>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold">Agenda</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {minutes.agenda && minutes.agenda.length > 0 ? (
                    minutes.agenda.map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))
                  ) : (
                    <li className="text-gray-500">No agenda items specified</li>
                  )}
                </ul>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold">Discussion Points</h4>
                {minutes.discussion && minutes.discussion.length > 0 ? (
                  <div className="space-y-3">
                    {minutes.discussion.map((point: any, index: number) => (
                      <div key={index}>
                        <h5 className="font-medium">{point.topic}</h5>
                        <p className="text-gray-700 ml-2">{point.summary}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No discussion points specified</p>
                )}
              </div>
              
              <div>
                <h4 className="text-lg font-semibold">Action Items</h4>
                {minutes.actionItems && minutes.actionItems.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {minutes.actionItems.map((item: any, index: number) => (
                      <li key={index}>
                        <span className="font-medium">{item.assignee}</span>: {item.task}
                        {item.deadline && <span className="text-gray-600"> (Deadline: {item.deadline})</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">No action items specified</p>
                )}
              </div>
              
              <div>
                <h4 className="text-lg font-semibold">Decisions</h4>
                {minutes.decisions && minutes.decisions.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {minutes.decisions.map((decision: any, index: number) => (
                      <li key={index}>
                        {decision.description} (Made by: {decision.madeBy} on {decision.date})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">No decisions specified</p>
                )}
              </div>
              
              <div>
                <h4 className="text-lg font-semibold">Next Steps</h4>
                {minutes.nextSteps && minutes.nextSteps.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {minutes.nextSteps.map((step: any, index: number) => (
                      <li key={index}>
                        <span className="font-medium">{step.owner}</span>: {step.description}
                        {step.deadline && <span className="text-gray-600"> (Deadline: {step.deadline})</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">No next steps specified</p>
                )}
              </div>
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