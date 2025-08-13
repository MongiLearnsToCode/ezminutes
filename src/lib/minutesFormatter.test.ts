import { generateExecutiveSummary, createHierarchicalStructure } from './minutesFormatter';
import { MeetingMinutes } from './aiProcessor';

describe('minutesFormatter', () => {
  const mockMinutes: MeetingMinutes = {
    title: "Project Planning Meeting",
    date: "2023-06-15",
    attendees: ["John Doe", "Sarah Smith", "Mike Johnson"],
    agenda: ["Project overview", "Timeline discussion", "Resource allocation"],
    discussion: [
      {
        topic: "Project Overview",
        summary: "John presented the project goals and key deliverables."
      },
      {
        topic: "Timeline Discussion",
        summary: "The team agreed on a 3-month timeline with monthly milestones."
      }
    ],
    actionItems: [
      {
        assignee: "John",
        task: "Create detailed project plan",
        deadline: "2023-06-20"
      },
      {
        assignee: "Sarah",
        task: "Research potential vendors",
        deadline: "2023-06-25"
      }
    ],
    decisions: [
      {
        description: "Use React for frontend development",
        madeBy: "Team consensus",
        date: "2023-06-15"
      }
    ],
    nextSteps: [
      {
        description: "Schedule next planning session",
        owner: "Mike",
        deadline: "2023-06-18"
      }
    ]
  };

  describe('generateExecutiveSummary', () => {
    it('should generate a properly formatted executive summary', () => {
      const summary = generateExecutiveSummary(mockMinutes);
      
      // Check that key information is included
      expect(summary).toContain('Project Planning Meeting');
      expect(summary).toContain('2023-06-15');
      expect(summary).toContain('John Doe, Sarah Smith, Mike Johnson');
      expect(summary).toContain('Key Discussion Points:');
      expect(summary).toContain('Key Decisions:');
      expect(summary).toContain('Action Items:');
      expect(summary).toContain('Next Steps:');
      
      // Check that specific items are included
      expect(summary).toContain('John: Create detailed project plan (Deadline: 2023-06-20)');
      expect(summary).toContain('Use React for frontend development');
    });

    it('should handle minutes with missing optional fields', () => {
      const minimalMinutes: MeetingMinutes = {
        title: "Quick Standup",
        date: "2023-06-15",
        attendees: [],
        agenda: [],
        discussion: [],
        actionItems: [],
        decisions: [],
        nextSteps: []
      };
      
      const summary = generateExecutiveSummary(minimalMinutes);
      expect(summary).toContain('Quick Standup');
      expect(summary).toContain('2023-06-15');
    });
  });

  describe('createHierarchicalStructure', () => {
    it('should create a hierarchical structure with proper indentation', () => {
      const structure = createHierarchicalStructure(mockMinutes);
      
      // Check that the structure contains key sections
      expect(structure.title).toBe('Project Planning Meeting');
      expect(structure.metadata).toBeDefined();
      expect(structure.metadata.attendees).toEqual(["John Doe", "Sarah Smith", "Mike Johnson"]);
      expect(structure.executiveSummary).toContain('Project Planning Meeting');
      expect(structure.mainContent).toBeDefined();
      expect(structure.mainContent.discussionPoints).toHaveLength(2);
    });

    it('should handle empty sections gracefully', () => {
      const minimalMinutes: MeetingMinutes = {
        title: "Empty Meeting",
        date: "2023-06-15",
        attendees: [],
        agenda: [],
        discussion: [],
        actionItems: [],
        decisions: [],
        nextSteps: []
      };
      
      const structure = createHierarchicalStructure(minimalMinutes);
      expect(structure.title).toBe('Empty Meeting');
    });
  });
});