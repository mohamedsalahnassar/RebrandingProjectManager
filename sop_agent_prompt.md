# SOP: Rebranding Project Manager - AI Agent Bootstrap Prompt

## Context
You are an AI agent tasked with building or extending the **Rebranding Project Manager** web application. This application is used by a development team to manage a large-scale "Rebranding" migration project across multiple banking applications.

---

## Project Goal
Build a **premium, high-performance, single-page web application** that allows a Project Manager to:
1.  Track the migration status of features across multiple apps (e.g., ENBD X, EI+, LivX).
2.  Manage team members, their roles, and their availability.
3.  Allocate engineers to modules with full visibility into their workload conflicts.
4.  Track releases with UAT and Go-Live dates.
5.  View a "bird's-eye" executive dashboard of project health.

---

## Technical Constraints

| Constraint | Value |
| :--- | :--- |
| **Framework** | React (via Vite) |
| **Styling** | **Vanilla CSS only.** No TailwindCSS, Bootstrap, or other frameworks. Use CSS Variables for theming. |
| **State Management** | React Context API |
| **Persistence** | `localStorage` (client-side only) |
| **External Libraries** | `react-router-dom`, `date-fns`, `uuid`, `react-icons`. **Do not add new libraries unless critical.** |

---

## Design Requirements (Critical)

> **"The user should be WOW'd at first glance."**

1.  **Theme**: Dark mode with a "Premium Tech" aesthetic.
2.  **Visual Style**: **Glassmorphism** (semi-transparent panels with `backdrop-filter: blur`).
3.  **Micro-Interactions**: Subtle `hover` effects, fade-in animations, and smooth transitions.
4.  **Colors**: Use a sophisticated color palette. Primary Blue (`#3b82f6`), Accent Violet (`#8b5cf6`), Success Emerald, Warning Amber, Danger Red.
5.  **Typography**: Use a modern sans-serif like Inter.
6.  **Modals**: All modals must be **centered**, with a **max-width constraint**, and a backdrop blur. A shared `Modal` component exists for this.

---

## Core Modules

### 1. Executive Dashboard (`/`)
-   **Purpose**: Instant health check and risk identification.
-   **KPIs**: Total Assignments, In Progress, Completed, At Risk.
-   **Visualizations**: Module Progress Bars, Team Capacity (Top 5 busiest), Risk Table.

### 2. Feature Catalog (`/features`)
-   **Purpose**: Track feature migration status across all target applications.
-   **Data Model**: `{ id, name, module (ID), status: { [appKey]: 'pending' | 'dev' | 'testing' | 'done' | 'na' } }`
-   **UI**: Table with Module filters, inline status toggles. Status is a circular icon that opens a popover menu on hover.

### 3. Assignments Matrix (`/assignments`)
-   **Purpose**: Allocate engineers to modules for a given time period.
-   **Layout**:
    -   **Sidebar (Resource Pool)**: List of all engineers. Each shows an availability indicator (Green = Free, Red = Busy).
    -   **Main Grid (Matrix)**: Rows = Modules. Columns = `iOS Team` | `Android Team`.
-   **Interaction**: **Drag and Drop** from the sidebar into a drop zone.
-   **Availability Logic**: Check `assignments` for overlapping date ranges with the user-defined "Planning Period".

### 4. Team Manager (`/team`)
-   **Purpose**: CRUD for team members.
-   **Data Model**: `{ id, name, role, email? }`

### 5. Release Manager (`/releases`)
-   **Purpose**: Define release versions with key dates.
-   **Data Model**: `{ id, version, uatStart, uatEnd, goLiveDate }`

### 6. Settings & Data (`/settings`)
-   **Purpose**: App configuration and data management.
-   **Tabs**:
    -   **General Configuration**: Manage Modules (with Icon, Color, Design Link), Manage Apps.
    -   **Data Management**: Export/Import JSON, Reset Data.

---

## Data Model (v3)

```javascript
// localStorage key: 'rebranding_project_manager_data'
{
  version: 3,
  members: [{ id, name, role }],
  features: [{ id, name, module: 'module-id', status: { enbd_x: 'done', ... } }],
  releases: [{ id, version, uatStart, uatEnd, goLiveDate }],
  assignments: [{ id, module: 'module-id', memberId, startDate, dueDate, testDueDate, status, platform }],
  modules: [{ id, name, icon, color, designLink }],
  apps: [{ key: 'enbd_x', label: 'ENBD X' }]
}
```

**Important**: A `migrations.js` utility exists. If you change the schema, increment `DATA_VERSION` and add a migration function.

---

## File Structure

```
src/
├── App.jsx                # Main layout, routing, sidebar
├── index.css              # Global styles, CSS variables, utility classes
├── context/
│   └── ProjectContext.jsx # Global state management
├── components/
│   └── common/
│       └── Modal.jsx      # Reusable centered modal
├── modules/
│   ├── Dashboard/
│   ├── FeatureCatalog/
│   ├── Assignments/
│   ├── TeamManager/
│   ├── ReleaseManager/
│   └── Settings/
└── utils/
    ├── migrations.js      # Data versioning & migration logic
    └── csvHelpers.js      # CSV utilities
```

---

## How to Start Working

1.  **Read the Context**: Understand the project goal and constraints above.
2.  **Find the Task**: Check `/Users/mohamednassar/Documents/Projects/RebrandingProjectManager`.
3.  **Understand State**: Review `ProjectContext.jsx` to see the data shape and available actions.
4.  **Make Changes**: When editing, follow the styling conventions in `index.css`. Use `.glass-panel`, `.btn`, `.btn-primary`, etc.
5.  **Test**: Run `npm run dev` and verify visually. Always ensure no console errors.
6.  **Data Migration**: If you modify the data schema, update `migrations.js`.

---

## Non-Negotiables

-   **No UI regressions.** The app must look premium at all times.
-   **No full-width modals.** All modals must use the `Modal` component.
-   **No hardcoded Modules/Apps.** These are now dynamic from state.
-   **Preserve existing data.** Test with existing `localStorage` data to ensure migrations don't break.
