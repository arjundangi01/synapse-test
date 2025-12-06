# Template Rules Implementation Guide

## Overview

This document explains how template rules are now fully implemented and applied when creating documents. The system supports multiple content modes, sidebar navigation, and canvas/excalidraw integration.

## Features Implemented

### 1. Enhanced Document Editor (`DocumentEditorEnhanced`)

The new enhanced document editor supports:

- **Writing Mode**: Rich text editing with TipTap
- **Canvas Mode**: Excalidraw-style drawing and diagramming
- **Mixed Mode**: Switch between writing and canvas modes

### 2. Template Rule Application

When creating a document from a template, the following rules are automatically applied:

#### Layout Rules

- **SIDEBAR_NAVIGATION**: Creates a sidebar with navigation items
- **SPLIT_PANEL**: Two-panel layout (sidebar + content)
- **THREE_PANEL**: Three-panel layout (sidebar + content + AI insights)

#### Content Mode Rules

- **WRITING_MODE**: Enables rich text editing
- **CANVAS_MODE**: Enables Excalidraw canvas
- **MIXED_MODE**: Enables both writing and canvas modes

#### Behavior Rules

- **STRUCTURED_FORM**: Creates default document sections
- **VERSION_CONTROL**: Tracks document versions
- **TAGGING**: Enables document tagging

### 3. Sidebar Navigation

When a template has `SIDEBAR_NAVIGATION` rule enabled:

1. Default sidebar items are created based on template config
2. Users can add/edit/delete sidebar items
3. Sidebar items can be:
   - **Sections**: Link to document sections
   - **Documents**: Link to other documents
   - **Folders**: Organize items hierarchically

### 4. Canvas/Excalidraw Integration

When `CANVAS_MODE` or `MIXED_MODE` is enabled:

- Excalidraw canvas is available for drawing
- Canvas data is saved to the document
- Supports diagrams, flowcharts, and visual documentation
- Canvas data is stored as JSON in the database

## How to Use

### Creating a Document with Template Rules

1. **Select a Template**: When creating a new document, choose a template that has the rules you want
2. **Choose Inheritance**:
   - **Linked**: Document receives template updates
   - **Snapshot**: One-time copy, independent
3. **Template Rules Applied**: The document automatically gets:
   - Sidebar navigation (if rule enabled)
   - Content mode (writing/canvas/mixed)
   - Default sections (if structured form enabled)

### Using Canvas Mode

1. If template has `CANVAS_MODE` or `MIXED_MODE` enabled
2. Click the "Canvas" button in the mode selector
3. Draw diagrams, flowcharts, or visual documentation
4. Canvas data is auto-saved

### Using Mixed Mode

1. If template has `MIXED_MODE` enabled
2. Switch between "Write" and "Canvas" tabs
3. Combine text and visual documentation in one document

### Managing Sidebar

1. If template has `SIDEBAR_NAVIGATION` enabled
2. Sidebar appears on the left
3. Click "+" to add new items
4. Click items to navigate to sections/documents
5. Drag to reorder (coming soon)

## Template Rule Configuration

### Example Template with Multiple Rules

```json
{
  "name": "Engineering RFC Template",
  "rules": [
    {
      "type": "SIDEBAR_NAVIGATION",
      "enabled": true,
      "config": {
        "defaultItems": [
          { "title": "Overview", "type": "SECTION", "sectionId": "overview" },
          {
            "title": "Motivation",
            "type": "SECTION",
            "sectionId": "motivation"
          },
          { "title": "Design", "type": "SECTION", "sectionId": "design" }
        ]
      }
    },
    {
      "type": "MIXED_MODE",
      "enabled": true,
      "config": {}
    },
    {
      "type": "VERSION_CONTROL",
      "enabled": true,
      "config": {}
    }
  ]
}
```

## Database Schema Updates

### Document Model

Added `canvasData` field to store Excalidraw data:

```prisma
model Document {
  // ... existing fields
  canvasData  Json?    // Store Excalidraw canvas data
  // ... rest of fields
}
```

## API Updates

### Update Document

The update document endpoint now accepts `canvasData`:

```typescript
PATCH /api/documents/[id]
{
  "title": "Document Title",
  "content": "<html>...</html>",
  "canvasData": "{\"elements\":[...],\"appState\":{...}}",
  "sidebarStructure": [...]
}
```

## Component Structure

```
components/documents/
├── document-editor.tsx          # Original editor (still available)
├── document-editor-enhanced.tsx # New enhanced editor with canvas
├── document-sidebar.tsx         # Sidebar navigation
└── ...
```

## Migration Required

After pulling these changes, run:

```bash
npm run db:migrate
```

This will add the `canvasData` field to the Document model.

## Future Enhancements

- [ ] Drag-and-drop sidebar reordering
- [ ] Canvas templates/presets
- [ ] Collaborative canvas editing
- [ ] Export canvas as image/PDF
- [ ] More template rule types
- [ ] Rule conflict resolution UI

## Troubleshooting

### Canvas Not Loading

1. Ensure `@excalidraw/excalidraw` is installed: `npm install @excalidraw/excalidraw`
2. Check browser console for errors
3. Verify template has `CANVAS_MODE` or `MIXED_MODE` enabled

### Sidebar Not Showing

1. Verify template has `SIDEBAR_NAVIGATION` rule enabled
2. Check document was created with template
3. Verify template snapshot was created correctly

### Template Rules Not Applied

1. Check template rules are enabled
2. Verify document was created with template selected
3. Check inheritance mode (linked vs snapshot)
4. Review server logs for errors
