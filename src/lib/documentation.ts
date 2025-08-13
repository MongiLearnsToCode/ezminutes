// src/lib/documentation.ts
export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface DocumentationSection {
  id: string;
  title: string;
  content: string;
  subSections?: DocumentationSection[];
}

// FAQ Items
export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'what-is-easyminutes',
    question: 'What is EasyMinutes?',
    answer: 'EasyMinutes is an AI-powered tool that transforms your chaotic meeting notes into structured, professional minutes in under 10 seconds. Simply paste your notes or upload a document, and we\'ll generate organized minutes with action items, decisions, and next steps.'
  },
  {
    id: 'how-does-it-work',
    question: 'How does EasyMinutes work?',
    answer: 'EasyMinutes uses advanced AI to analyze your meeting notes and extract key information. Our system identifies attendees, agenda items, discussion points, action items with assignees, decisions made, and next steps. The entire process takes less than 10 seconds.'
  },
  {
    id: 'what-formats-supported',
    question: 'What file formats are supported?',
    answer: 'We currently support .txt and .docx (Word) documents for file uploads. For audio, we support common formats like WAV, MP3, and WEBM. If you have a different format, you can paste the content directly into the text area.'
  },
  {
    id: 'is-there-a-free-trial',
    question: 'Is there a free trial?',
    answer: 'Yes! You can generate up to 3 meeting minutes per month for free. No credit card required. If you need more, you can upgrade to a Pro plan for unlimited generations.'
  },
  {
    id: 'how-secure-is-my-data',
    question: 'How secure is my meeting data?',
    answer: 'We take security seriously. All data is encrypted in transit and at rest. We never store your meeting content longer than necessary for processing, and we never share your data with third parties. All processing happens securely in our cloud environment.'
  },
  {
    id: 'can-i-cancel-anytime',
    question: 'Can I cancel my subscription anytime?',
    answer: 'Yes, you can cancel your subscription at any time. Your access will continue until the end of your current billing period. We don\'t charge any cancellation fees.'
  },
  {
    id: 'what-if-i-need-help',
    question: 'What if I need help or have questions?',
    answer: 'We offer email support for all users and chat support for Pro and Team plan subscribers. You can also check our documentation and FAQ section for answers to common questions.'
  }
];

// Documentation Sections
export const DOCUMENTATION_SECTIONS: DocumentationSection[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    content: 'Learn how to quickly start generating professional meeting minutes with EasyMinutes.',
    subSections: [
      {
        id: 'creating-account',
        title: 'Creating an Account',
        content: 'You can start using EasyMinutes immediately without creating an account. For Pro features and to save your minutes, you can create an account by clicking the "Sign Up" button in the top right corner.'
      },
      {
        id: 'first-minute',
        title: 'Generating Your First Minute',
        content: 'To generate your first meeting minute: 1. Paste your meeting notes into the text area 2. Or upload a .txt or .docx file 3. Or record audio from your meeting 4. Click "Generate Minutes" 5. In under 10 seconds, you\'ll have professional minutes!'
      }
    ]
  }
];

// Get FAQ item by ID
export function getFAQItemById(id: string): FAQItem | undefined {
  return FAQ_ITEMS.find(item => item.id === id);
}

// Get documentation section by ID
export function getDocumentationSectionById(id: string): DocumentationSection | undefined {
  return findSectionById(DOCUMENTATION_SECTIONS, id);
}

// Helper function to recursively find a section by ID
function findSectionById(sections: DocumentationSection[], id: string): DocumentationSection | undefined {
  for (const section of sections) {
    if (section.id === id) {
      return section;
    }
    
    if (section.subSections) {
      const found = findSectionById(section.subSections, id);
      if (found) {
        return found;
      }
    }
  }
  
  return undefined;
}

// Search documentation
export function searchDocumentation(query: string): (FAQItem | DocumentationSection)[] {
  const results: (FAQItem | DocumentationSection)[] = [];
  const lowerQuery = query.toLowerCase();
  
  // Search FAQ items
  for (const item of FAQ_ITEMS) {
    if (item.question.toLowerCase().includes(lowerQuery) || 
        item.answer.toLowerCase().includes(lowerQuery)) {
      results.push(item);
    }
  }
  
  // Search documentation sections
  function searchSections(sections: DocumentationSection[]) {
    for (const section of sections) {
      if (section.title.toLowerCase().includes(lowerQuery) || 
          section.content.toLowerCase().includes(lowerQuery)) {
        results.push(section);
      }
      
      if (section.subSections) {
        searchSections(section.subSections);
      }
    }
  }
  
  searchSections(DOCUMENTATION_SECTIONS);
  
  return results;
}
