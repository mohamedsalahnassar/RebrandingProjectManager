# SOP: Rebranding Project Manager - AI Agent Bootstrap Prompt

## Context
You are an AI agent tasked with building or extending the **Rebranding Project Manager** web application. This application is used by a development team to manage a large-scale "Rebranding" migration project across multiple banking applications within the Emirates NBD ecosystem.

---

## Project Goal
Build a **premium, high-performance, single-page web application** that allows a Project Manager to:
1.  Maintain a catalog of all features in the Emirates NBD ecosystem with their availability per app.
2.  Track the rebranding migration status of features (a feature is only complete when done across ALL apps).
3.  Manage team members, their roles, and their availability.
4.  Allocate engineers to modules with full visibility into their workload and date conflicts.
5.  Track releases with UAT and Go-Live dates.
6.  View a "bird's-eye" executive dashboard of project health.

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
-   **KPIs**: Total Features in Progress, Completed Features, At Risk, Pending Start.
-   **Visualizations**: Module Progress Bars, Team Workload Overview (Top 5 busiest), Risk Table.

---

### 2. Features Catalog (`/features`)
-   **Purpose**: A comprehensive catalog of ALL features developed across the Emirates NBD ecosystem. This is NOT about rebranding status—it documents what features exist and which apps have them enabled.
-   **Data Model**: 
    ```javascript
    { 
      id, 
      name, 
      description?, 
      module (ID), 
      availability: { 
        [appKey]: true | false  // e.g., { enbd_x: true, ei_plus: false, liv_x: true }
      } 
    }
    ```
-   **UI**: 
    -   Table with columns: Feature Name, Module, and one column per App (ENBD X, EI+, LivX).
    -   Each app column shows a toggle or checkbox indicating if the feature is **enabled** or **disabled** in that app.
    -   Search and filter by module.
    -   Add/Edit/Delete features.
-   **Key Distinction**: This page answers "What features exist and where are they available?" — NOT "What is the rebranding status?"

---

### 3. Feature Status Tracker (`/status`)
-   **Purpose**: Track the rebranding/migration status of features. A feature is considered complete ONLY when it is fully migrated across ALL target apps and rolled out.
-   **Data Model**: 
    ```javascript
    { 
      id, 
      featureId (reference to Features Catalog), 
      status: 'pending' | 'in-progress' | 'testing' | 'completed',
      startDate?,
      completedDate?,
      notes?
    }
    ```
-   **UI**:
    -   Card or table view showing each feature being tracked.
    -   Status is a single value (not per-app) since features must be completed holistically.
    -   Status badge with color coding: Pending (gray), In Progress (blue), Testing (amber), Completed (green).
    -   Filter by status, module.
    -   Click to edit status, add notes, set dates.
-   **Key Distinction**: This page answers "What is the migration progress of each feature?" — Progress is tracked as a whole, not per-app.

---

### 4. Assignments Matrix (`/assignments`)
-   **Purpose**: Allocate engineers to modules for a given time period with visibility into conflicts.
-   **Layout**:
    -   **No sidebar resource pool.** Instead, the matrix is the primary interface.
    -   **Main Grid (Matrix)**: Rows = Modules. Columns = `iOS Team` | `Android Team`.
    -   Each cell (drop zone) contains assigned engineers and a **"+ Add" button**.
-   **Add Engineer Interaction**:
    -   Clicking the **"+"** icon opens a modal/popover listing all engineers.
    -   Each engineer shows an **availability indicator** based on the module's configured start/end dates:
        -   🟢 **Available**: No conflicting assignments during the module's dates.
        -   🟡 **Partial**: Has some overlapping assignments but not fully booked.
        -   🔴 **Busy**: Fully booked during the module's dates.
    -   Selecting an engineer assigns them to that module/platform.
-   **Module Date Configuration**: Each module has `startDate` and `endDate` fields (managed in Settings). Availability is calculated against these dates.
-   **Data Model for Assignments**:
    ```javascript
    { 
      id, 
      module: 'module-id', 
      memberId, 
      platform: 'ios' | 'android',
      status: 'pending' | 'in-progress' | 'completed' | 'blocked'
    }
    ```

---

### 5. Team Manager (`/team`)
-   **Purpose**: CRUD for team members.
-   **Data Model**: `{ id, name, role, email?, platform?: 'ios' | 'android' | 'qa' | 'both' }`
-   **UI**: Card grid view with search and filter by role/platform.

---

### 6. Release Manager (`/releases`)
-   **Purpose**: Define release versions with key dates.
-   **Data Model**: `{ id, version, uatStart, uatEnd, goLiveDate }`
-   **UI**: Release cards with timeline visualization showing UAT period and go-live marker.

---

### 7. Settings & Data (`/settings`)
-   **Purpose**: App configuration and data management.
-   **Tabs**:
    -   **Modules**: Manage Modules with Name, Icon, Color, Design Link, **Start Date**, and **End Date** (used for assignment availability calculation).
    -   **Apps**: Manage target Apps (e.g., ENBD X, EI+, LivX).
    -   **Data Management**: Export/Import JSON, Reset Data.

---

## Data Model (v4)

```javascript
// localStorage key: 'rebranding_project_manager_data'
{
  version: 4,
  members: [{ id, name, role, email?, platform? }],
  features: [{ 
    id, 
    name, 
    description?, 
    module: 'module-id', 
    availability: { enbd_x: true, ei_plus: false, liv_x: true } 
  }],
  featureStatus: [{
    id,
    featureId: 'feature-id',
    status: 'pending' | 'in-progress' | 'testing' | 'completed',
    startDate?,
    completedDate?,
    notes?
  }],
  releases: [{ id, version, uatStart, uatEnd, goLiveDate }],
  assignments: [{ 
    id, 
    module: 'module-id', 
    memberId, 
    platform: 'ios' | 'android',
    status 
  }],
  modules: [{ 
    id, 
    name, 
    icon, 
    color, 
    designLink?, 
    startDate, 
    endDate 
  }],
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
│       ├── Modal.jsx      # Reusable centered modal
│       └── EngineerPicker.jsx  # Engineer selection with availability
├── modules/
│   ├── Dashboard/
│   ├── FeaturesCatalog/   # Feature availability catalog
│   ├── FeatureStatus/     # Rebranding status tracker (NEW)
│   ├── Assignments/
│   ├── TeamManager/
│   ├── ReleaseManager/
│   └── Settings/
└── utils/
    ├── migrations.js      # Data versioning & migration logic
    └── helpers.js         # Shared utilities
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
-   **Features Catalog ≠ Feature Status.** These are distinct concepts and must be separate pages.
-   **Feature completion is holistic.** A feature is not "done" until completed for ALL apps.

---

## Module Summary Table

| Route | Module | Purpose |
|-------|--------|---------|
| `/` | Dashboard | KPIs, progress overview, risk items |
| `/features` | Features Catalog | Catalog of all features with per-app availability (enabled/disabled) |
| `/status` | Feature Status | Rebranding migration progress tracker (single status per feature) |
| `/assignments` | Assignments Matrix | Engineer allocation with "+" button and availability indicators |
| `/team` | Team Manager | CRUD for team members |
| `/releases` | Release Manager | UAT and go-live date tracking |
| `/settings` | Settings | Modules (with dates), Apps, Data management |
