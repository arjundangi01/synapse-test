# Quick Start Guide

## Installation

1. **Navigate to the project directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## First Steps

### 1. Explore Projects
- Click "Go to Projects" on the home page
- View existing projects or create a new one
- Filter by category or type

### 2. Create a Project
- Click "New Project" button
- Fill in project details
- Choose project type (Technical or Business)
- Select or create a category

### 3. Create a Document
- Open a project
- Go to "Documents" tab
- Click "New Document"
- Optionally select a template
- Start writing!

### 4. Use Templates
- Navigate to "Templates" from home page
- Browse available templates
- Create a custom template
- Use templates when creating documents

### 5. Chat with Documents
- Open any document
- Go to "Chat" tab
- Ask questions about the document
- AI will answer and flag missing information

### 6. Generate Visuals
- Open a document
- Go to "Visuals" tab
- Select visual type
- Click "Generate" to create diagrams

### 7. Check Compliance (Technical Projects)
- Open a technical project
- Go to "Compliance" tab
- Click "Generate Report"
- Review and resolve issues

### 8. Manage Modules (Business Projects)
- Open a business project
- Go to "Modules" tab
- Create modules for different aspects
- Organize your project

## Key Features to Try

### Template System
1. Go to Templates
2. Click "New Template"
3. Choose a preset or start blank
4. Select rules you want
5. Configure metadata
6. Create template

### Document Editor
1. Create or open a document
2. Use formatting toolbar
3. Add headings, lists, code blocks
4. Insert images and links
5. Save your changes

### AI Chat
1. Open a document
2. Switch to Chat tab
3. Ask: "What is this document about?"
4. Ask questions not in the document
5. See AI flag missing information

### Compliance Checking
1. Open a technical project
2. Go to Compliance tab
3. Generate compliance report
4. Review issues
5. Mark issues as resolved

## Navigation Structure

```
Home
├── Projects
│   ├── Project List
│   ├── Create Project
│   └── Project Detail
│       ├── Overview
│       ├── Documents
│       │   ├── Document List
│       │   ├── Create Document
│       │   └── Document Editor
│       │       ├── Edit
│       │       ├── Chat
│       │       ├── Visuals
│       │       └── History
│       ├── Modules (Business)
│       ├── Compliance (Technical)
│       ├── Members
│       └── Integrations
└── Templates
    ├── Template Library
    ├── Create Template
    └── Template Detail
```

## Tips

1. **Use Templates**: Save time by using templates for common document types
2. **Chat Feature**: Use AI chat to quickly find information in long documents
3. **Compliance**: Regularly check compliance for technical projects
4. **Modules**: Organize business projects into logical modules
5. **Version History**: Check document history to see changes over time
6. **Integrations**: Link external tools like GitHub and Figma

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors
```bash
# Check TypeScript version
npx tsc --version

# Rebuild
npm run build
```

## Next Steps

1. **Connect Backend**: Set up API endpoints
2. **Add Authentication**: Implement user authentication
3. **Database**: Connect to database
4. **AI Integration**: Connect real AI services
5. **Deploy**: Deploy to production

## Support

For issues or questions:
- Check the README.md
- Review PROJECT_SUMMARY.md
- Check code comments
- Contact development team

