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
> **CRITICAL**: The UI must match the visual style of `Design_Guidlines/dashboard.webp` and `branding-look&feel-layout.webp` **EXACTLY**. The colors, spacing, glassmorphism intensity, and layout must be a pixel-perfect execution of these references. Generic dark themes are NOT acceptable.

### Design References
Refer to the `Design_Guidlines/` folder for visual style references:

| File | Purpose |
|------|---------|
| `branding-look&feel-layout.webp` | Overall dark theme, glassmorphism, spacing, typography |
| `data-tables-layout.webp` | Table styling, inline editing patterns, row hover states |
| `profiles&assignments.webp` | Profile cards, assignment chips, availability indicators |
| `Team&progress.webp` | Progress bars, team workload visualization |

### Strict Design System (The "Midnight Glass" Look)
**Do not deviate from these values.**

#### 1. Color Palette (Hardcoded)
-   **Background**: `#050511` (Deepest Midnight)
-   **Surface/Card**: `rgba(20, 20, 35, 0.6)` (Glass)
-   **Surface Hover**: `rgba(40, 40, 60, 0.7)`
-   **Primary**: `#4f46e5` (Indigo 600)
-   **Primary Gradient**: `linear-gradient(135deg, #4f46e5 0%, #8b5cf6 100%)`
-   **Accent**: `#c026d3` (Fuchsia 600 - Use sparingly for gradients/glows)
-   **Text Primary**: `#ffffff` (White)
-   **Text Secondary**: `#9ca3af` (Gray 400)
-   **Borders**: `rgba(255, 255, 255, 0.08)`

#### 2. Glassmorphism Specs
-   **Backdrop Blur**: `20px` (Heavy Blur)
-   **Saturation**: `180%` (Vibrant look)
-   **Border**: `1px solid rgba(255, 255, 255, 0.08)`
-   **Shadow**: `0 8px 32px 0 rgba(0, 0, 0, 0.37)`

#### 3. Typography (Inter)
-   **Weights**: 400 (Regular), 500 (Medium), 600 (Semi-Bold). **NO Bold (700)** unless huge headers.
-   **Tracking**: `-0.01em` (Tight/Premium feel).

#### 4. Layout Specifications
-   **Sidebar Width**: `280px` (Fixed). Background: `rgba(10, 10, 20, 0.8)` with Blur.
-   **Sidebar Style**: Full height, border-right `rgba(255,255,255,0.05)`.
-   **Main Content**: `flex: 1`, Padding `32px` (`--spacing-xl`).
-   **Page Title**: font-size `2rem`, weight `700`, tracking `-0.02em`, White.

#### 5. Component Restrictions
-   **Buttons**: `border-radius: 8px`. Primary buttons use the **Primary Gradient**.
-   **Inputs**: `background: rgba(0,0,0,0.3)`. `border-radius: 8px`. No default browser borders.
-   **Tables**: Transparent backgrounds. Header text `uppercase`, `text-xs`, `tracking-wider`.

---

## Core Modules

### 1. Executive Dashboard (`/`)
-   **Purpose**: Instant health check, risk identification, and project insights.
-   **KPIs**: Total Features Tracked, Team Members, Modules (displayed as large numbers).
-   **Widgets**:
    1. **Status Progress Bar**: Segmented horizontal bar showing Completed/In Progress/Pending percentages.
    2. **Circular Progress Tracker**: SVG circular progress showing overall project completion with Done/Active/Pending counts.
    3. **Module Progress**: List of modules with progress bars and feature counts.
    4. **Upcoming Releases**: Timeline view showing next releases with Go-Live and UAT dates.
    5. **Team Workload**: Top 5 busiest team members with assignment counts.
    6. **Recent Activity**: Feed of recently updated features with status badges.
    7. **At-Risk Modules**: Modules under 25% completion or with no features.

---

### 2. Features Catalog (`/features`)
-   **Purpose**: A comprehensive catalog of ALL features developed across the Emirates NBD ecosystem.
-   **Data Model**: 
    ```javascript
    { 
      id, 
      name, 
      description?, 
      module (ID), 
      availability: { [appKey]: boolean }
    }
    ```
-   **UI Requirements**:
    -   **Inline Editing**: Name, description, and module should be editable directly in the table row.
        -   Click on name/description → Inline text input appears.
        -   Click on module → Inline dropdown appears.
        -   Tab key moves to next field, Enter saves, Escape cancels.
    -   Toggle switches for app availability (ENBD X, EI+, LivX).
    -   Search and filter by module.
    -   Quick Add row at top of table.

---

### 3. Feature Status Tracker (`/status`)
-   **Purpose**: Track the rebranding/migration status of features holistically.
-   **Data Model**: 
    ```javascript
    { 
      id, 
      featureId, 
      status: 'pending' | 'in-progress' | 'testing' | 'completed',
      startDate?,
      completedDate?,
      notes?
    }
    ```
-   **UI**: Card view with status selector buttons and date/notes editing.

---

### 4. Assignments Matrix (`/assignments`)
-   **Purpose**: Allocate engineers to modules with visibility into conflicts.
-   **Layout**:
    -   **Module Rows**: Each row shows module name, **editable inline dates**, and team columns.
    -   **Inline Date Editing**: Click on module date range → Date pickers appear inline.
    -   **Team Columns**: `iOS Team` | `Android Team` with assigned engineers and "+" button.
-   **Engineer Picker (Enhanced)**:
    -   When clicking "+", show modal with all engineers.
    -   For each engineer show availability: 🟢 Available, 🟡 Partial, 🔴 Busy.
    -   **For Partial/Busy engineers**: Show tooltip or inline details with:
        -   Which module(s) they're assigned to
        -   Date range of each conflicting assignment
    -   Availability recalculates when module dates change.
-   **Calendar View (CRITICAL)**:
    -   Must match the layout in `Design_Guidlines/calendar-view-top_right_corner.webp`.
    -   **Visuals**: A timeline view showing Modules, assigned Engineers, and **Member Leaves**.
    -   **Conflicts**: Visually highlight days where a member is double-booked or on leave.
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
-   **Leaves Integration**:
    -   When assigning a member, the picker MUST check for `leaves`.
    -   If a member is on leave during the module duration, show a "On Leave" conflict (different from "Busy").

---

### 5. Team Manager & Leaves (`/team`)
-   **Purpose**: CRUD for team members and **Lead Management**.
-   **Data Model**: `{ id, name, role, email?, platform?: 'ios' | 'android' | 'qa' | 'both' }`
-   **Leaves Management**:
    -   Ability to add/edit/remove leaves for each member.
    -   Data Model: `{ id, memberId, startDate, endDate, reason, type: 'annual' | 'sick' | 'other' }`
-   **UI**: Card grid view for members. Clicking a member opens a detailed view/modal to manage their profile AND leaves side-by-side.

---

### 6. Release Manager (`/releases`)
-   **Purpose**: Define release versions with key dates.
-   **Data Model**: `{ id, version, uatStart, uatEnd, goLiveDate }`
-   **UI**: Release cards with timeline visualization.

---

### 7. Estimations (`/estimations`)
-   **Purpose**: Record man-day effort estimates for each feature per app. For data representation only; does not affect schedules.
-   **Data Model**:
    ```javascript
    // Stored in features.estimations
    { 
      [appKey]: number | null  // e.g., { enbd_x: 5, ei_plus: null, liv_x: 3 }
    }
    ```
-   **UI Requirements**:
    -   Table view listing all features with their details (read-only).
    -   Columns: Feature Name, Description, Module, then one column per App for estimation input.
    -   **Only estimation fields are editable** (inline number input).
    -   Estimation values are optional per app (null if not entered).
    -   Show module color badge for visual grouping.
    -   Search and filter by module.
    -   Display total estimated man-days per app at bottom.

---

### 8. Settings & Data (`/settings`)
-   **Purpose**: App configuration and data management.
-   **Tabs**:
    -   **Modules**: Name, Color, Start Date, End Date, Design Link.
    -   **Apps**: Manage target Apps.
    -   **Data Management**: Export/Import JSON, Reset Data.

---

## Data Model (v5)

```javascript
{
  version: 5,
  version: 5,
  members: [{ id, name, role, email?, platform? }],
  leaves: [{ id, memberId, startDate, endDate, reason, type }], // NEW: Member leaves
  features: [{ 
    id, 
    name, 
    description?, 
    module, 
    availability: { appKey: boolean },
    estimations: { appKey: number | null }  // NEW: man-day estimates per app
  }],
  featureStatus: [{ id, featureId, status, startDate?, completedDate?, notes? }],
  releases: [{ id, version, uatStart, uatEnd, goLiveDate }],
  assignments: [{ id, module, memberId, platform, status }],
  modules: [{ id, name, icon, color, designLink?, startDate, endDate }],
  apps: [{ key, label }]
}
```

---

## Import Data Guide

When importing data from external sources (e.g., Excel), the JSON file must follow this structure:

### Required Structure
```json
{
  "version": 4,
  "members": [],
  "features": [],
  "featureStatus": [],
  "releases": [],
  "assignments": [],
  "modules": [],
  "leaves": [],
  "apps": []
}
```

### Field Specifications

#### Members
```json
{
  "id": "unique-string (use uuid)",
  "name": "Full Name (required)",
  "role": "Job Title (required)",
  "email": "email@example.com (optional)",
  "platform": "ios | android | qa | both (optional, defaults to 'both')"
}
```

#### Leaves
```json
{
  "id": "unique-string",
  "memberId": "member-id (required)",
  "startDate": "YYYY-MM-DD (required)",
  "endDate": "YYYY-MM-DD (required)",
  "reason": "string (optional)",
  "type": "annual | sick | other (required)"
}
```

#### Modules
```json
{
  "id": "unique-string (use uuid)",
  "name": "Module Name (required)",
  "color": "#hex-color (required, e.g. #3b82f6)",
  "startDate": "YYYY-MM-DD (required)",
  "endDate": "YYYY-MM-DD (required)",
  "designLink": "URL (optional)"
}
```

#### Features
```json
{
  "id": "unique-string (use uuid)",
  "name": "Feature Name (required)",
  "description": "Description (optional)",
  "module": "module-id (required, must match a module.id)",
  "availability": {
    "app_key_1": true,
    "app_key_2": false
  }
}
```

#### Apps
```json
{
  "key": "lowercase_underscore_key (required, e.g. enbd_x)",
  "label": "Display Name (required, e.g. ENBD X)"
}
```

#### Releases
```json
{
  "id": "unique-string",
  "version": "v1.0.0 (required)",
  "uatStart": "YYYY-MM-DD (required)",
  "uatEnd": "YYYY-MM-DD (required)",
  "goLiveDate": "YYYY-MM-DD (required)"
}
```

#### Assignments
```json
{
  "id": "unique-string",
  "module": "module-id (required)",
  "memberId": "member-id (required)",
  "platform": "ios | android (required)",
  "status": "pending | in-progress | completed | blocked (required)"
}
```

#### Feature Status
```json
{
  "id": "unique-string",
  "featureId": "feature-id (required)",
  "status": "pending | in-progress | testing | completed (required)",
  "startDate": "YYYY-MM-DD (optional)",
  "completedDate": "YYYY-MM-DD (optional)",
  "notes": "string (optional)"
}
```

### Excel to JSON Conversion Tips
1. Generate UUIDs for all `id` fields using `crypto.randomUUID()` or similar.
2. Ensure module IDs are created first, then reference them in features.
3. Ensure member IDs are created first, then reference them in assignments.
4. Date format must be `YYYY-MM-DD` (ISO 8601).
5. Boolean values for availability must be `true` or `false`, not strings.
6. Validate that all referenced IDs exist before import.

---

## File Structure

```
src/
├── App.jsx
├── index.css
├── context/
│   └── ProjectContext.jsx
├── components/
│   └── common/
│       ├── Modal.jsx
│       ├── EngineerPicker.jsx
│       └── InlineEdit.jsx
├── modules/
│   ├── Dashboard/
│   ├── FeaturesCatalog/
│   ├── FeatureStatus/
│   ├── Assignments/
│   ├── TeamManager/
│   ├── ReleaseManager/
│   └── Settings/
└── utils/
    ├── migrations.js
    └── helpers.js
```

---

## Non-Negotiables

-   **No UI regressions.** The app must look premium at all times.
-   **No full-width modals.** All modals must use the `Modal` component.
-   **Inline editing preferred** over modals for quick data entry.
-   **Features Catalog ≠ Feature Status.** These are distinct concepts.
-   **Availability recalculation** must happen immediately when dates change.
-   **Follow Design Guidelines** in `Design_Guidlines/` folder.
