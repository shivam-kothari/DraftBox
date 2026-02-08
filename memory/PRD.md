# DraftBox - Product Requirements Document

## Overview
DraftBox is a cross-platform social media content manager that helps users draft and refine posts for LinkedIn and Twitter using AI-powered generation.

## Core Features Implemented

### 1. Content Generation
- **Idea Input**: Multi-line textarea for user's content seed
- **Tone Selection**: 5 tones (Professional, Witty, Urgent, Empathetic, Informative)
- **Dual Platform Generation**: Creates LinkedIn and Twitter drafts simultaneously
- **Platform-Specific Optimization**:
  - LinkedIn: Long-form (800-1000 chars), professional, insightful
  - Twitter: Short (under 280 chars), punchy, high-engagement

### 2. AI Integration
- **Model**: Google Gemini API (gemini-3-flash-preview)
- **Library**: emergentintegrations v0.1.0
- **Authentication**: Emergent LLM Key (with fallback support for custom API keys)
- **Response Format**: Structured JSON with text and hashtags for each platform

### 3. Content Refinement
- **Per-Platform Refinement**: Each draft can be independently refined
- **Instruction-Based**: Users provide natural language instructions
- **Examples**: "make it shorter", "add a call to action", "more professional"

### 4. Image Management
- **Multi-Image Upload**: Select multiple files at once
- **Storage**: Base64 data URLs in React state
- **Gallery Actions**: Add more images, delete individual images
- **Per-Platform**: Each draft has its own image gallery

### 5. Output & Copy
- **Clipboard Integration**: Copy button for each draft
- **Formatted Output**: Combines text + hashtags with proper spacing
- **Toast Notifications**: User feedback for all actions

### 6. Design System
- **Theme**: Industrial Minimalist x Gen Z Utility
- **Color Palette**: Dark theme (#09090b background) with Safety Orange accent (#f97316)
- **Typography**: 
  - Headings: JetBrains Mono (monospace)
  - Body: Manrope (sans-serif)
- **Layout**: Split-screen (sidebar input, main content area with draft cards)
- **Interactions**: 
  - Playful loading messages ("Polishing the vibe...", "Deleting the cringe...")
  - Hover effects on cards
  - Active state animations on buttons

## Technical Architecture

### Backend (FastAPI)
- **Framework**: FastAPI with async/await
- **Database**: MongoDB (Motor async driver)
- **Endpoints**:
  - `POST /api/generate`: Generate dual platform content
  - `POST /api/refine`: Refine specific platform content
- **AI Integration**: emergentintegrations.llm.chat.LlmChat

### Frontend (React)
- **Framework**: React 19 with Hooks
- **Styling**: Tailwind CSS + Custom CSS
- **Components**: Shadcn/UI component library
- **State Management**: React useState
- **Toast**: Sonner library
- **Icons**: Lucide React

### Environment Variables
- Backend: `EMERGENT_LLM_KEY`, `MONGO_URL`, `DB_NAME`, `CORS_ORIGINS`
- Frontend: `REACT_APP_BACKEND_URL`

## API Response Examples

### Generate Response
```json
{
  "linkedin": {
    "text": "Long-form professional content...",
    "hashtags": ["Hashtag1", "Hashtag2", "Hashtag3"]
  },
  "twitter": {
    "text": "Short punchy content...",
    "hashtags": ["Tag1", "Tag2"]
  }
}
```

### Refine Response
```json
{
  "text": "Refined content based on instruction..."
}
```

## Testing Results
- **Backend**: 100% (11/11 tests passed)
- **Frontend**: 90% (all core features working)
- **Known Issues**: Minor browser clipboard permission warnings (doesn't affect functionality)

## Future Enhancement Opportunities
- Corporate to Chaotic vibe slider (deferred for MVP)
- Content history/drafts persistence
- Scheduled posting integration
- Analytics for hashtag performance
- Multi-account management
