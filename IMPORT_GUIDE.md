# Import Guide for Rebranding Project Manager

This guide explains how to structure data for importing into the Rebranding Project Manager application.

## File Format

Import files must be valid JSON with a `.json` extension.

---

## Required Structure

```json
{
  "version": 4,
  "members": [],
  "features": [],
  "featureStatus": [],
  "releases": [],
  "assignments": [],
  "modules": [],
  "apps": []
}
```

All arrays are required. Use empty arrays `[]` if no data exists for that entity.

---

## Entity Specifications

### Apps (Define First)
Apps define the target applications for feature availability tracking.

```json
{
  "key": "enbd_x",
  "label": "ENBD X"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `key` | string | ✅ | Unique lowercase key with underscores only |
| `label` | string | ✅ | Display name for the app |

**Example:**
```json
"apps": [
  { "key": "enbd_x", "label": "ENBD X" },
  { "key": "ei_plus", "label": "EI+" },
  { "key": "liv_x", "label": "LivX" }
]
```

---

### Modules (Define Second)
Modules group features and define schedule dates for assignments.

```json
{
  "id": "mod-auth-001",
  "name": "Authentication",
  "color": "#3b82f6",
  "startDate": "2026-01-15",
  "endDate": "2026-02-15",
  "designLink": "https://figma.com/..."
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✅ | Unique identifier (use UUID) |
| `name` | string | ✅ | Module name |
| `color` | string | ✅ | Hex color code (e.g., `#3b82f6`) |
| `startDate` | string | ✅ | Start date in `YYYY-MM-DD` format |
| `endDate` | string | ✅ | End date in `YYYY-MM-DD` format |
| `designLink` | string | ❌ | URL to design files |

---

### Members (Define Third)
Team members who can be assigned to modules.

```json
{
  "id": "mem-001",
  "name": "Ahmed Hassan",
  "role": "iOS Engineer",
  "email": "ahmed@example.com",
  "platform": "ios"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✅ | Unique identifier |
| `name` | string | ✅ | Full name |
| `role` | string | ✅ | Job title |
| `email` | string | ❌ | Email address |
| `platform` | string | ❌ | `ios`, `android`, `qa`, or `both` |

---

### Features
Features in the ecosystem with availability per app.

```json
{
  "id": "feat-001",
  "name": "Biometric Login",
  "description": "Face ID and Touch ID authentication",
  "module": "mod-auth-001",
  "availability": {
    "enbd_x": true,
    "ei_plus": true,
    "liv_x": false
  }
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✅ | Unique identifier |
| `name` | string | ✅ | Feature name |
| `description` | string | ❌ | Brief description |
| `module` | string | ✅ | Module ID (must exist in modules) |
| `availability` | object | ✅ | Map of app keys to boolean values |

**Note:** Availability keys must match the `key` values defined in `apps`.

---

### Releases

```json
{
  "id": "rel-001",
  "version": "v2.0.0",
  "uatStart": "2026-01-15",
  "uatEnd": "2026-01-31",
  "goLiveDate": "2026-02-15"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✅ | Unique identifier |
| `version` | string | ✅ | Version string (e.g., `v2.0.0`) |
| `uatStart` | string | ✅ | UAT start date (`YYYY-MM-DD`) |
| `uatEnd` | string | ✅ | UAT end date (`YYYY-MM-DD`) |
| `goLiveDate` | string | ✅ | Go-live date (`YYYY-MM-DD`) |

---

### Assignments
Engineer allocations to modules.

```json
{
  "id": "assign-001",
  "module": "mod-auth-001",
  "memberId": "mem-001",
  "platform": "ios",
  "status": "in-progress"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✅ | Unique identifier |
| `module` | string | ✅ | Module ID |
| `memberId` | string | ✅ | Member ID |
| `platform` | string | ✅ | `ios` or `android` |
| `status` | string | ✅ | `pending`, `in-progress`, `completed`, `blocked` |

---

### Feature Status
Migration progress tracking (optional).

```json
{
  "id": "status-001",
  "featureId": "feat-001",
  "status": "in-progress",
  "startDate": "2026-01-10",
  "completedDate": null,
  "notes": "Working on UI migration"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✅ | Unique identifier |
| `featureId` | string | ✅ | Feature ID |
| `status` | string | ✅ | `pending`, `in-progress`, `testing`, `completed` |
| `startDate` | string | ❌ | Start date (`YYYY-MM-DD`) or `null` |
| `completedDate` | string | ❌ | Completion date or `null` |
| `notes` | string | ❌ | Notes about progress |

---

## Validation Rules

1. **IDs must be unique** within their entity type.
2. **Referenced IDs must exist**: 
   - `features.module` → must exist in `modules`
   - `assignments.module` → must exist in `modules`
   - `assignments.memberId` → must exist in `members`
   - `featureStatus.featureId` → must exist in `features`
   - `features.availability` keys → must exist in `apps`
3. **Dates must be ISO format**: `YYYY-MM-DD` (e.g., `2026-01-15`)
4. **Booleans must be actual JSON booleans**: `true` or `false`, not `"true"` strings

---

## Excel Conversion Tips

When converting Excel data to this JSON format:

1. **Generate UUIDs**: Use `=LOWER(CONCATENATE(DEC2HEX(RANDBETWEEN(0,4294967295),8),"-",...))` or use an online UUID generator.

2. **Create entities in order**: Apps → Modules → Members → Features → Assignments

3. **Use a lookup for IDs**: Create a mapping sheet that converts readable names to IDs.

4. **Validate dates**: Ensure dates are in `YYYY-MM-DD` format, not Excel's date serial numbers.

5. **Convert availability from columns**: If you have columns like "ENBD X", "EI+", convert Y/N or 1/0 to JSON booleans.

---

## Example Complete File

```json
{
  "version": 4,
  "apps": [
    { "key": "enbd_x", "label": "ENBD X" },
    { "key": "ei_plus", "label": "EI+" }
  ],
  "modules": [
    {
      "id": "mod-001",
      "name": "Authentication",
      "color": "#3b82f6",
      "startDate": "2026-01-15",
      "endDate": "2026-02-15"
    }
  ],
  "members": [
    {
      "id": "mem-001",
      "name": "Ahmed Hassan",
      "role": "iOS Engineer",
      "platform": "ios"
    }
  ],
  "features": [
    {
      "id": "feat-001",
      "name": "Biometric Login",
      "module": "mod-001",
      "availability": { "enbd_x": true, "ei_plus": false }
    }
  ],
  "releases": [],
  "assignments": [
    {
      "id": "assign-001",
      "module": "mod-001",
      "memberId": "mem-001",
      "platform": "ios",
      "status": "pending"
    }
  ],
  "featureStatus": []
}
```
