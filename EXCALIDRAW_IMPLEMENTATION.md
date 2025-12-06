# Excalidraw Canvas Implementation

## Overview

The Excalidraw canvas feature has been fully implemented for documents with `CANVAS_MODE` or `MIXED_MODE` template rules.

## Implementation Details

### 1. Excalidraw Wrapper Component

Created `components/documents/excalidraw-wrapper.tsx`:

- Properly imports Excalidraw with dynamic loading (SSR disabled)
- Handles container dimensions
- Manages Excalidraw state and callbacks

### 2. CSS Import

Added Excalidraw CSS to `app/layout.tsx`:

```typescript
import "@excalidraw/excalidraw/index.css";
```

This is **required** for Excalidraw to render properly.

### 3. Document Editor Enhanced

Updated `components/documents/document-editor-enhanced.tsx`:

- Supports three modes: Write, Canvas, and Mixed
- In Mixed mode, users can switch between Write and Canvas tabs
- Canvas data is automatically saved to the document

### 4. Database Support

Added `canvasData` field to Document model:

```prisma
model Document {
  canvasData  Json? // Store Excalidraw canvas data
  // ... other fields
}
```

## How It Works

### Canvas Mode

When a template has `CANVAS_MODE` enabled:

1. User sees "Canvas" mode button
2. Clicking it shows the Excalidraw interface
3. All drawings are saved automatically

### Mixed Mode

When a template has `MIXED_MODE` enabled:

1. User sees "Mixed" mode button
2. Inside Mixed mode, there are two tabs: "Write" and "Canvas"
3. User can switch between writing and drawing
4. Both content types are saved to the document

## Usage

1. **Create a template** with `CANVAS_MODE` or `MIXED_MODE` rule
2. **Create a document** from that template
3. **Select Canvas mode** (or Mixed mode → Canvas tab)
4. **Start drawing** - Excalidraw interface appears
5. **Drawings are auto-saved** to the document

## Features

✅ Full Excalidraw functionality:

- Drawing tools (pen, rectangle, ellipse, arrow, etc.)
- Text tools
- Shape tools
- Selection and manipulation
- Undo/Redo
- Export options

✅ Data Persistence:

- Canvas data saved to database
- Loads existing drawings when opening document
- Auto-save on changes

✅ Responsive Design:

- Works in all screen sizes
- Proper container dimensions
- Smooth tab switching

## Troubleshooting

### Canvas Not Showing

1. **Check CSS import**: Ensure `@excalidraw/excalidraw/index.css` is imported in `app/layout.tsx`
2. **Check template rules**: Verify template has `CANVAS_MODE` or `MIXED_MODE` enabled
3. **Check browser console**: Look for any import errors
4. **Verify package**: Run `npm install @excalidraw/excalidraw`

### Canvas Not Saving

1. Check `canvasData` field exists in database (run migrations)
2. Verify `onCanvasChange` callback is working
3. Check network tab for API errors

### Tabs Not Switching

1. Verify Mixed mode is selected
2. Check that tabs are properly connected with state
3. Look for console errors

## Migration Required

After pulling these changes:

```bash
npm run db:migrate
```

This adds the `canvasData` field to the Document model.

## Package Version

Currently using: `@excalidraw/excalidraw@^0.18.0`

To update:

```bash
npm install @excalidraw/excalidraw@latest
```
