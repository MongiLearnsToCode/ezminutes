# EasyMinutes - AI-Powered Meeting Minutes Generator

## Project Overview

EasyMinutes is a Next.js-based web application that transforms messy meeting notes into professional, structured minutes using AI-powered processing. The application allows users to input meeting content through text or document uploads, processes the content using Google's Gemini API, and generates well-structured meeting minutes with automatic identification of action items, decisions, and key discussion points.

The application follows a freemium model with a trial period allowing 3 free generations before requiring users to upgrade to a Pro subscription for unlimited access. Pro features include saving minutes to an account, exporting to PDF/DOCX, and audio transcription capabilities.

## Technology Stack

- **Frontend Framework**: Next.js 15+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: React hooks and custom hooks
- **AI Processing**: Google Gemini API
- **File Processing**: Built-in text processing and future DOCX support with mammoth library
- **UI Components**: Radix UI, Lucide React icons

## Project Structure

```
ezminutes/
├── src/
│   ├── app/                 # Next.js app router pages and API routes
│   │   ├── api/
│   │   │   └── generate/    # API route for AI processing
│   │   └── page.tsx         # Main application page
│   ├── components/          # Reusable UI components
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Business logic and utility functions
│   └── ...
├── tasks/                   # Task tracking and progress documentation
├── public/                  # Static assets
└── ...
```

## Key Features Implemented

1. **Meeting Input Interface**:
   - Text area for pasting meeting notes
   - Drag-and-drop file upload for documents
   - Professional, clean UI with clear visual hierarchy

2. **AI Processing Engine**:
   - Integration with Google Gemini API
   - Structured prompt engineering for consistent output
   - Automatic identification of meeting elements:
     - Meeting title/subject
     - Attendees/participants
     - Key discussion points
     - Action items with assignees
     - Decisions made
     - Next steps and deadlines

3. **Professional Output Display**:
   - Clean, executive-level formatting
   - Automatic highlighting of action items and decisions
   - Inline editing capabilities for all sections
   - Ability to add/remove sections dynamically

4. **Trial Experience Management**:
   - Session-based usage tracking (3 free generations)
   - Gentle upgrade prompts at natural conversion points
   - Clear indication of Pro features
   - Feature gating for Pro-only functionalities

5. **Pro Features**:
   - Save minutes to account
   - Export to PDF/DOCX
   - Audio transcription (planned)
   - Email sharing (planned)

## Development Workflow

The project follows a task-based development approach with comprehensive documentation in markdown task lists. Each task is broken down into sub-tasks that must be completed sequentially. The workflow includes:

1. Implement one sub-task at a time
2. Mark completed sub-tasks in the task list
3. Run tests after completing all sub-tasks in a parent task
4. Commit changes with conventional commit messages
5. Update the "Relevant Files" section in task documentation

## Building and Running

### Development

```bash
npm run dev
```

Runs the app in development mode on [http://localhost:3000](http://localhost:3000)

### Production

```bash
npm run build
npm run start
```

Builds and starts the app in production mode

### Linting

```bash
npm run lint
```

Runs ESLint to check for code quality issues

## Environment Variables

The application requires the following environment variables:

- `GEMINI_API_KEY`: Google Gemini API key for AI processing
- `NEXT_PUBLIC_*`: Any public environment variables (if needed)

## Development Conventions

1. **Component Structure**: 
   - Components are created as separate files in the `src/components` directory
   - Each component uses TypeScript interfaces for props
   - Components follow a clean, professional design aesthetic

2. **State Management**:
   - Custom hooks are used for complex state logic
   - State is managed using React's useState and useEffect hooks
   - Business logic is separated into the `src/lib` directory

3. **API Integration**:
   - API routes follow Next.js App Router conventions
   - Proper error handling and validation for all API endpoints
   - Async/await patterns for API calls

4. **UI/UX Principles**:
   - Professional, minimalist aesthetic
   - Immediate feedback for user actions
   - Clear visual hierarchy
   - Responsive design for all screen sizes

5. **Code Quality**:
   - TypeScript for type safety
   - ESLint for code linting
   - Conventional commit messages for git history

## Future Development Areas

1. **File Processing Enhancements**:
   - Integration of `mammoth` library for DOCX file parsing
   - Support for additional file formats
   - Audio processing capabilities for transcription

2. **Advanced Features**:
   - User authentication and account management
   - Minutes organization and search functionality
   - Team collaboration features
   - Calendar integration

3. **Performance Optimization**:
   - Caching of generated minutes
   - Optimized API response times
   - Improved loading states and animations

4. **Testing**:
   - Unit tests for all components and functions
   - Integration tests for API routes
   - End-to-end testing with Playwright