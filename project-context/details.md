📘 Universal Knowledge Center – Requirements Document (Updated v2)

Project Listing & Access Management (Descriptive Version)

1.1 Purpose
This module allows an organization to manage all their projects in one place.
The goal is to provide a simple and clear interface where admins can view every project, understand its purpose, and control which employees have access to it.
1.2 Description
The system should display a centralized list of all projects created within the organization.
Each project can represent any type of work — technical projects, HR initiatives, marketing campaigns, finance audits, product launches, etc.
Admins should be able to:
View all projects.

Add or remove team members.

Assign roles to members based on what they are allowed to do.

Organize projects using categories, so the system works for any business domain.

1.3 Project Categories
The platform should allow the organization to define custom categories.
Examples:
Software Development

Employee Onboarding (HR)

Brand Campaign (Marketing)

Process Optimization (Operations)

Audit & Compliance (Finance)

Product Design (UI/UX)

This ensures the platform supports any type of project, not just tech-based projects.

Project Feature
Each project contains a main project document that can be written by both the developer and AI.

AI can convert the written document into visual format (diagrams, flows, images).

Users can chat with the document to ask questions about the project.

If a user asks something not explained in the document, AI should:

Identify missing information

Flag it for the developer as “Required Update”

If AI detects that the document is outdated or inaccurate, it should flag it for review.

Projects can integrate external tools such as GitHub, Figma, design files, repos, or other assets to support different project types.

Type of Project

Technical Project

1. Organization Practice Compliance
   AI should automatically check if the project follows organization-level coding and design practices.

If any required practice is missing or violated, AI must generate a compliance report with:

What is missing

Where the issue exists

Suggested fix

2. Common Features (Same as all project types)
   Technical projects will support all core features:
   Project Document (written by developer + AI)

Chat with Document (ask questions, get guidance)

AI Visual Documentation (flowcharts, diagrams, architecture)

External Integrations like:

GitHub / GitLab / Bitbucket (code repos)

Figma / Design tools

Any other relevant assets

Business Projects – Short Requirements

1. Multi-Module Project Structure
   Business projects should support multiple modules (e.g., Planning, Operations, Finance, Marketing, HR, etc.).

Each module holds its own documents, resources, checklists, and workflows.

2. Easy Navigation
   Users should be able to quickly navigate between project modules.

Project layout should be organized so users can easily find relevant information without relying only on AI.

3. AI Assistance
   Users can ask AI questions about any module in the project.

AI pulls information from all modules to provide context-aware answers.

4. Readable & Well-Organized Structure
   Even though AI can answer questions, the project must still be structured in a way that:

Users can manually read and understand the project.

Modules are clearly separated and easy to browse.

Documentation feels organized, not overwhelming.

Template Feature — Dynamic Document Layouts
Purpose
Provide reusable, configurable document templates so organizations and teams can create project documents tailored to different business types, project types, and use cases. Templates define rules that control layout, permitted content types, editing modes, versioning behavior, and integrations. Any document created from a template inherits its layout and behavior.

Key Concepts
Template: A saved configuration containing a set of rules and metadata (name, description, tags, preview, permissions).

Rule: A single capability or constraint that a template applies to documents (e.g., sidebar navigation, free-draw canvas, structured sections, version control policy).

Preset: Predefined templates for common business use-cases (e.g., Engineering RFC, Product PRD, Marketing Campaign Plan, HR Onboarding).

Custom Template: User-created template composed by selecting multiple rules.

Document: New or existing content instance created from a template; it follows the template’s layout and rules at creation time (and optionally stays linked to the template for upgrades).

Rule Types (examples)
Templates are built from rules. Each rule should have options/parameters the creator can configure.
Layout & Navigation
Sidebar navigation (VS Code / Stripe docs style): hierarchical sections, collapsible folders.

Split/three-panel layout: sidebar + editor + AI/insights panel.

Floating Table of Contents and sticky headings.

Content Modes
Writing mode (rich text blocks, headings, code blocks).

Canvas/draw mode (Excalidraw-style or Miro-style panels) — supports freehand drawing, diagrams, sticky notes.

Mixed mode: allow pages to mix text, code, and drawings.

Structured forms/templates (title, objectives, acceptance criteria — enforce fields).

Behavior & Governance
Version control rule: enable version history, branching, approvals, and auto-snapshots.

Locking & permissions: lock sections or modules from editing for specific roles.

Review workflow: require review and approval before publishing.

Audit & compliance checks (for technical projects): auto-run compliance rules and require fixes.

Search & Metadata
Tagging rules: auto-apply tags or require tags at creation.

Cross-references: automatic backlinking and related-content suggestions.

Integrations
Repo linking (GitHub/GitLab), design embeds (Figma), task links, attachments.

Live preview/embed rules (e.g., live code, design prototypes).

Rendering & Export
Export rules: PDF/HTML export presets, print-friendly layout.

Accessibility enforcement (WCAG checks).

How Template Creation Works (UX Flow)
Create Template: User clicks “New Template”.

Choose Preset or Start Blank: Select a predefined business-use preset or begin with an empty template.

Select Rules: Present a catalog of rule cards (Layout, Draw, Versioning, Permissions, etc.). User toggles rules and configures options per rule (e.g., enable sidebar + set default collapsible depth).

Preview: Live-preview area renders a sample document with chosen rules applied.

Save Metadata: Provide name, description, tags, visibility (org-wide / team / private), and thumbnail preview.

Publish: Template is added to Template Library and is available when creating new documents.

Creating Documents from Templates (UX Flow)
Apply Template: When creating a new document, user selects a template from the library (filterable by business type, tags, or team).

Inheritance Option: Choose whether the document stays linked to template updates:

Linked — document receives layout/behavior updates when template changes (with merge/approval UI).

Snapshot — document gets a one-time copy of template rules and is independent thereafter.

Document-level Overrides: Allow document owners to make local adjustments (e.g., toggle TOC visibility) where permitted by template rules.

Handling Multiple & Conflicting Rules
Rule Priorities: Define deterministic priority (layout rules > content mode rules > behavior rules). When two selected rules conflict, the higher priority rule wins and the preview shows the resolved state.

Conflict Resolution UX: When a conflict occurs, show a clear explanation in the preview with options:

Accept resolved behavior

Edit rule settings

Reorder rule priority

Compatibility Matrix: UI should display rule compatibility hints (e.g., “Canvas mode + Structured form = partial support”).

Template Management & Governance
Template Library: Browse, search, and filter templates (by business, team, tags).

Versioned Templates: Templates have versions; changes create new versions and show changelog.

Permissions: Only template admins can publish org-wide templates; teams can create team-scoped templates.

Template Forking: Allow teams to fork org templates to create custom variants.

Template Marketplace (optional): Share templates across organizations or with public library.

Implementation Considerations (developer notes)
Rule Registry: Implement a modular rule registry where each rule is a plugin with:

Config schema

UI editor component for configuration

Renderer for the preview and document runtime

Renderer Engine: Compose layout at runtime by reading the template rule set and rendering components (editor, canvas, sidebar, AI panel).

Preview Sandbox: Use an isolated sandbox to preview combined rules before applying.

Storage Model:

Templates: store rule list + rule configuration + metadata + versioning info.

Documents: store content + reference to template id + template snapshot/version used.

Upgrade Path: When templates change, provide a migration UI for documents linked to the template (show diff & apply/reject changes).

Performance: Lazy-load heavy features (canvas, Figma embeds) only when needed.

Extensibility: Make it easy to add new rule types later (e.g., AI-checker, schedulers).

UX Deliverables to Ask Designers
Template creation screen (wizard + rule catalog).

Rule configuration editor (per-rule settings modal).

Live preview panel while composing template.

Template library browsing UI with filters and previews.

Document creation flow showing template selection and inheritance options.

Conflict resolution modal for incompatible rules.

Template version history / changelog screen.

Admin controls: publish, fork, deprecate, archive templates.

Short Summary (one-liner to paste into a design brief)
Create a flexible Template Library that lets users compose dynamic, multi-capability document templates by selecting configurable rules (layout, content modes, versioning, governance, integrations). Templates produce consistent, previewable document layouts, support mixed behaviors (text + drawing + structured forms), and include governance for template versions and document inheritance.
