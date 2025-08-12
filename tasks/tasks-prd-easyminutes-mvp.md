## Relevant Files

- `src/app/page.tsx` - Main page where the primary user interface for meeting input and minutes display will be implemented.
- `src/app/api/generate/route.ts` - API route handler for processing meeting input and generating minutes using the AI engine.
- `src/components/FileUpload.tsx` - Component for handling drag-and-drop file uploads with validation.
- `src/components/FileUpload.test.tsx` - Unit tests for FileUpload component.
- `src/components/LoadingIndicator.tsx` - Component for displaying professional loading animations during processing.
- `src/components/LoadingIndicator.test.tsx` - Unit tests for LoadingIndicator component.
- `src/components/MeetingInput.tsx` - Component for handling user input (text paste, file uploads).
- `src/components/MeetingInput.test.tsx` - Unit tests for MeetingInput component.
- `src/components/MinutesDisplay.tsx` - Component for displaying the generated professional minutes.
- `src/components/MinutesDisplay.test.tsx` - Unit tests for MinutesDisplay component.
- `src/components/EditableSection.tsx` - Component for inline editing of generated minutes sections.
- `src/components/EditableSection.test.tsx` - Unit tests for EditableSection component.
- `src/hooks/useMeetingState.ts` - Custom hook for managing the state of the meeting input and generated minutes.
- `src/lib/aiProcessor.ts` - Library function to interface with the Google Gemini API for processing meeting content.
- `src/lib/aiProcessor.test.ts` - Unit tests for aiProcessor library.
- `src/lib/fileProcessor.ts` - Library functions for handling file uploads and processing (.txt, .docx).
- `src/lib/fileProcessor.test.ts` - Unit tests for fileProcessor library.
- `src/lib/trialManager.ts` - Library for managing session-based trial usage and tracking generations.
- `src/lib/trialManager.test.ts` - Unit tests for trialManager library.

### Notes

- Unit tests should typically be placed alongside the code files they are testing (e.g., `MyComponent.tsx` and `MyComponent.test.tsx` in the same directory).
- Use `npx jest [optional/path/to/test/file]` to run tests. Running without a path executes all tests found by the Jest configuration.

## Tasks

- [ ] 1.0 Set up core application structure and main meeting input interface
  - [x] 1.1 Create a clean, professional landing page layout in `src/app/page.tsx` with clear visual hierarchy
  - [x] 1.2 Implement the primary text input area with prominent styling and placeholder text
  - [x] 1.3 Add drag-and-drop file upload zone for document support
  - [x] 1.4 Implement basic state management for user input (text and files)
  - [x] 1.5 Add loading indicators during processing with professional animations
  - [ ] 1.6 Create initial UI components for MeetingInput and MinutesDisplay
  - [ ] 1.3 Add drag-and-drop file upload zone for document support
  - [ ] 1.4 Implement basic state management for user input (text and files)
  - [ ] 1.5 Add loading indicators during processing with professional animations
  - [ ] 1.6 Create initial UI components for MeetingInput and MinutesDisplay

- [ ] 2.0 Implement AI processing engine for meeting minutes generation
  - [ ] 2.1 Set up Google Gemini API integration in `src/lib/aiProcessor.ts`
  - [ ] 2.2 Create structured prompts for consistent professional output formatting
  - [ ] 2.3 Implement logic for automatic identification of meeting elements (title, attendees, action items, decisions)
  - [ ] 2.4 Build API route handler in `src/app/api/generate/route.ts` to process requests
  - [ ] 2.5 Add error handling for API failures and invalid inputs
  - [ ] 2.6 Optimize response time to ensure processing completes within 10 seconds

- [ ] 3.0 Create professional output display and real-time editing functionality
  - [ ] 3.1 Design and implement MinutesDisplay component with professional template styling
  - [ ] 3.2 Create EditableSection component for inline editing of all generated sections
  - [ ] 3.3 Implement automatic highlighting and styling for action items and key decisions
  - [ ] 3.4 Add functionality to dynamically add/remove sections
  - [ ] 3.5 Ensure instant feedback for all text changes with optimistic UI updates
  - [ ] 3.6 Implement executive summary creation with proper hierarchical information structure

- [ ] 4.0 Implement trial experience management and pro conversion features
  - [ ] 4.1 Create session-based usage tracking in `src/lib/trialManager.ts` (3-5 generations)
  - [ ] 4.2 Implement gentle upgrade prompts at natural conversion points (after generation, during save/export)
  - [ ] 4.3 Add clear indication of Pro features (save, export, audio transcription) without being annoying
  - [ ] 4.4 Create UI elements for Pro feature placeholders (save/export buttons that trigger upgrade flows)
  - [ ] 4.5 Implement feature gating for Pro-only features (save, export, audio transcription)
  - [ ] 4.6 Design natural and non-pushy upgrade path UI

- [ ] 5.0 Add multi-input capabilities (text, document upload) and file processing
  - [ ] 5.1 Implement file upload handling with type validation (.txt, .docx) and size limits
  - [ ] 5.2 Integrate `mammoth` library for DOCX file parsing in `src/lib/fileProcessor.ts`
  - [ ] 5.3 Add support for processing text files
  - [ ] 5.4 Implement drag-and-drop functionality for file uploads
  - [ ] 5.5 Create UI feedback for successful file uploads and processing
  - [ ] 5.6 Add error handling for unsupported file types or processing failures
