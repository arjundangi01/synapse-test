# Universal Knowledge Center

A comprehensive project management and documentation platform built with Next.js, TypeScript, Tailwind CSS, and shadcn/ui.

## Features

### 🎯 Project Management
- **Project Listing**: Centralized view of all organization projects
- **Project Categories**: Customizable categories for organizing projects
- **Access Management**: Role-based access control (Owner, Editor, Viewer)
- **Project Types**: Support for Technical and Business projects

### 📝 Document Management
- **Rich Text Editor**: Full-featured document editor with TipTap
- **AI-Powered Writing**: AI assistance for document creation
- **Document Templates**: Reusable templates with configurable rules
- **Version Control**: Complete version history and document snapshots
- **Document Chat**: Interactive Q&A with documents using AI

### 🎨 Template System
- **Dynamic Templates**: Rule-based template configuration
- **Template Presets**: Pre-built templates for common use cases
- **Custom Templates**: Create templates tailored to your needs
- **Rule Engine**: Configurable rules for layout, content modes, behavior, and integrations
- **Template Library**: Browse and filter templates by category and visibility

### 🤖 AI Features
- **Document Chat**: Ask questions about documents and get AI-powered answers
- **Visual Documentation**: Generate diagrams, flowcharts, and architecture diagrams
- **Compliance Checking**: Automatic compliance reports for technical projects
- **Missing Information Detection**: AI flags missing or outdated information

### 🏢 Business Projects
- **Multi-Module Structure**: Organize projects into modules (Planning, Operations, Finance, Marketing, HR)
- **Module Management**: Each module has its own documents, resources, checklists, and workflows
- **Easy Navigation**: Quick access to all project modules

### 🔧 Technical Projects
- **Compliance Reports**: Automatic checking against organization practices
- **Issue Tracking**: Track and resolve compliance issues
- **Integration Support**: Connect GitHub, GitLab, Figma, and other tools

### 🔗 Integrations
- **GitHub/GitLab/Bitbucket**: Link code repositories
- **Figma**: Embed design files and prototypes
- **Custom Integrations**: Add any external tool or resource

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **State Management**: Zustand
- **Rich Text Editor**: TipTap
- **Form Handling**: React Hook Form
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
frontend/
├── app/                    # Next.js app router pages
│   ├── projects/          # Project management pages
│   ├── templates/         # Template management pages
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── projects/         # Project-related components
│   ├── documents/        # Document-related components
│   └── templates/        # Template-related components
├── store/                # Zustand state management
├── types/                # TypeScript type definitions
├── lib/                  # Utility functions
└── hooks/                # Custom React hooks
```

## Key Features Implementation

### Template System
The template system allows you to create reusable document templates with configurable rules:

- **Layout Rules**: Sidebar navigation, split panel, three-panel layout
- **Content Modes**: Writing mode, canvas mode, mixed mode, structured forms
- **Behavior Rules**: Version control, locking, review workflows, compliance checks
- **Integration Rules**: Repo linking, design embeds, live previews
- **Rendering Rules**: Export options, accessibility checks

### Document Editor
The document editor provides:

- Rich text editing with formatting options
- Code blocks with syntax highlighting
- Image and link support
- Real-time collaboration (ready for implementation)
- Auto-save functionality

### AI Chat
The document chat feature:

- Answers questions based on document content
- Flags missing information
- Detects outdated content
- Provides suggestions for improvements

### Compliance Checking
For technical projects:

- Automatic compliance report generation
- Issue tracking with severity levels
- Suggested fixes for each issue
- Resolution tracking

## Development

### Adding New Features

1. Create types in `types/index.ts`
2. Add state management in `store/`
3. Create components in `components/`
4. Add pages in `app/`

### Component Guidelines

- Use shadcn/ui components as base
- Follow TypeScript strict mode
- Implement proper error handling
- Add loading states for async operations
- Use Zustand for global state

## Future Enhancements

- [ ] Real-time collaboration
- [ ] Advanced AI features
- [ ] More integration options
- [ ] Mobile app
- [ ] Advanced analytics
- [ ] Export to multiple formats
- [ ] Advanced search and filtering
- [ ] Custom workflows
- [ ] Notification system
- [ ] Advanced permissions

## License

This project is proprietary software.

## Support

For issues and questions, please contact the development team.

