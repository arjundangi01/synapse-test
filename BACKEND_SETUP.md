# Backend Setup Guide

## Overview

The backend is built using Next.js API routes, Prisma ORM, and PostgreSQL. The architecture follows best practices with service layer separation, proper error handling, and type safety.

## Database Setup

### 1. Install Dependencies

```bash
npm install @prisma/client
npm install -D prisma
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/universal_knowledge_center?schema=public"
```

### 3. Initialize Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (for development)
npm run db:push

# Or create migration (for production)
npm run db:migrate

# Open Prisma Studio to view data
npm run db:studio
```

## Project Structure

```
frontend/
├── prisma/
│   └── schema.prisma          # Database schema
├── lib/
│   ├── prisma.ts              # Prisma client instance
│   ├── types/
│   │   └── api.ts             # API types and interfaces
│   └── utils/
│       ├── errors.ts          # Error handling utilities
│       ├── validation.ts      # Zod validation schemas
│       └── response.ts        # API response helpers
├── services/
│   ├── project.service.ts    # Project business logic
│   ├── document.service.ts   # Document business logic
│   ├── template.service.ts   # Template business logic
│   └── compliance.service.ts # Compliance business logic
└── app/
    └── api/
        ├── projects/          # Project endpoints
        ├── documents/         # Document endpoints
        ├── templates/         # Template endpoints
        └── categories/        # Category endpoints
```

## API Endpoints

### Projects

- `GET /api/projects` - List all projects (with pagination and filters)
- `POST /api/projects` - Create new project
- `GET /api/projects/[id]` - Get project by ID
- `PATCH /api/projects/[id]` - Update project
- `DELETE /api/projects/[id]` - Delete project
- `POST /api/projects/[id]/members` - Add member to project
- `PATCH /api/projects/[id]/members/[userId]` - Update member role
- `DELETE /api/projects/[id]/members/[userId]` - Remove member
- `GET /api/projects/[id]/documents` - Get project documents
- `POST /api/projects/[id]/documents` - Create document in project
- `GET /api/projects/[id]/compliance` - Get compliance reports
- `POST /api/projects/[id]/compliance` - Generate compliance report

### Documents

- `GET /api/documents/[id]` - Get document by ID
- `PATCH /api/documents/[id]` - Update document
- `DELETE /api/documents/[id]` - Delete document
- `GET /api/documents/[id]/chat` - Get chat messages
- `POST /api/documents/[id]/chat` - Add chat message

### Templates

- `GET /api/templates` - List all templates
- `POST /api/templates` - Create new template
- `GET /api/templates/[id]` - Get template by ID
- `PATCH /api/templates/[id]` - Update template
- `DELETE /api/templates/[id]` - Delete template

### Categories

- `GET /api/categories` - List all categories
- `POST /api/categories` - Create new category

## Database Schema Highlights

### Key Features

1. **Comprehensive Enums**: All status types, roles, and types are defined as enums for type safety
2. **Relationships**: Proper foreign keys and cascading deletes
3. **Indexes**: Strategic indexes on frequently queried fields
4. **Flexible JSON Fields**: Used for config, metadata, and dynamic data
5. **Versioning**: Document versioning and template versioning support
6. **Hierarchical Structures**: Support for nested sidebar items and document sections

### Important Models

- **User**: User management (ready for auth integration)
- **Project**: Core project entity with type (TECHNICAL/BUSINESS)
- **Document**: Documents with template support and versioning
- **Template**: Reusable templates with rule-based configuration
- **SidebarItem**: Hierarchical navigation structure
- **ComplianceReport**: Compliance checking for technical projects
- **BusinessModule**: Multi-module structure for business projects

## Service Layer

Services handle all business logic and database operations:

- **ProjectService**: Project CRUD, members, integrations, categories
- **DocumentService**: Document CRUD, sidebar items, chat, versions
- **TemplateService**: Template CRUD with rule validation
- **ComplianceService**: Compliance report generation and management

## Error Handling

All errors are handled consistently:

- `NotFoundError`: 404 for missing resources
- `ValidationError`: 400 for invalid input
- `ConflictError`: 409 for conflicts (e.g., duplicate members)
- `UnauthorizedError`: 401 for auth (ready for future)
- `ForbiddenError`: 403 for permissions (ready for future)

## Validation

All inputs are validated using Zod schemas:

- Request body validation
- Query parameter validation
- Type-safe parsing
- Detailed error messages

## Response Format

All API responses follow a consistent format:

```typescript
{
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
```

Paginated responses include:

```typescript
{
  success: true;
  data: {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }
}
```

## Next Steps

1. **Set up PostgreSQL database**
2. **Run migrations**: `npm run db:migrate`
3. **Seed initial data** (optional)
4. **Update frontend to use API endpoints**
5. **Add authentication** (when ready)
6. **Add real AI integration** (when ready)

## Development Tips

- Use Prisma Studio to view and edit data: `npm run db:studio`
- Check logs for query performance
- Use TypeScript for type safety
- Follow the service pattern for new features
- Add validation schemas for all inputs
- Handle edge cases in services

