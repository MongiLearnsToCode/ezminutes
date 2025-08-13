import { MeetingMinutes } from "@/lib/aiProcessor";

export function generateExecutiveSummary(minutes: MeetingMinutes): string {
  // Create an executive summary based on the meeting minutes
  const summaryLines: string[] = [];
  
  // Add meeting title and date
  summaryLines.push(`Meeting: ${minutes.title}`);
  if (minutes.date && minutes.date !== "Unknown") {
    summaryLines.push(`Date: ${minutes.date}`);
  }
  
  // Add attendees
  if (minutes.attendees && minutes.attendees.length > 0) {
    summaryLines.push(`Attendees: ${minutes.attendees.join(", ")}`);
  }
  
  // Add key discussion points
  if (minutes.discussion && minutes.discussion.length > 0) {
    summaryLines.push("\nKey Discussion Points:");
    minutes.discussion.slice(0, 3).forEach(point => {
      summaryLines.push(`• ${point.topic}: ${point.summary}`);
    });
  }
  
  // Add key decisions
  if (minutes.decisions && minutes.decisions.length > 0) {
    summaryLines.push("\nKey Decisions:");
    minutes.decisions.slice(0, 3).forEach(decision => {
      summaryLines.push(`• ${decision.description}`);
    });
  }
  
  // Add action items
  if (minutes.actionItems && minutes.actionItems.length > 0) {
    summaryLines.push("\nAction Items:");
    minutes.actionItems.slice(0, 5).forEach(item => {
      let actionLine = `• ${item.assignee}: ${item.task}`;
      if (item.deadline) {
        actionLine += ` (Deadline: ${item.deadline})`;
      }
      summaryLines.push(actionLine);
    });
  }
  
  // Add next steps
  if (minutes.nextSteps && minutes.nextSteps.length > 0) {
    summaryLines.push("\nNext Steps:");
    minutes.nextSteps.slice(0, 3).forEach(step => {
      let stepLine = `• ${step.owner}: ${step.description}`;
      if (step.deadline) {
        stepLine += ` (Deadline: ${step.deadline})`;
      }
      summaryLines.push(stepLine);
    });
  }
  
  return summaryLines.join("\n");
}

export function createHierarchicalStructure(minutes: MeetingMinutes): any {
  // Create a hierarchical structure for the minutes
  return {
    title: minutes.title,
    metadata: {
      date: minutes.date,
      attendees: minutes.attendees,
      agenda: minutes.agenda,
    },
    executiveSummary: generateExecutiveSummary(minutes),
    mainContent: {
      discussionPoints: minutes.discussion,
      decisions: minutes.decisions,
      actionItems: minutes.actionItems,
      nextSteps: minutes.nextSteps,
    }
  };
}