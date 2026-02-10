# Search & Filter - Visual Implementation Guide

## 🎨 UI Layout

```
╔════════════════════════════════════════════════════════════════╗
║                    Patient Dashboard                           ║
║          Complete medical health information management        ║
╚════════════════════════════════════════════════════════════════╝

╔════════════════════════════════════════════════════════════════╗
║  [🔍 Search tabs...........................] [Filter (11)] [↻]  ║
║   Search Bar                              Dropdown    Reset    ║
║                                           (Shows count)        ║
╚════════════════════════════════════════════════════════════════╝

     ↓ When Filter Dropdown is Clicked ↓

╔════════════════════════════════════════════════════════════════╗
║  [🔍 Search tabs...........................] [Filter (11)] [↻]  ║
║                                                                ║
║   ┌────────────────────────────────────────────────────┐       ║
║   │ ☑ Overview                                         │       ║
║   │ ☑ Patient                                          │       ║
║   │ ☑ Medical                                          │       ║
║   │ ☑ Clinical                                         │       ║
║   │ ☑ Lab                                              │       ║
║   │ ☑ Prescriptions                                    │       ║
║   │ ☑ Hospitalization                                  │       ║
║   │ ☑ Immunization                                     │       ║
║   │ ☑ Lifestyle                                        │       ║
║   │ ☑ Legal                                            │       ║
║   │ ☑ Security                                         │       ║
║   └────────────────────────────────────────────────────┘       ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝

╔════════════════════════════════════════════════════════════════╗
║ [📅] [👤] [❤️] [🩺] [🔬] [💊] [🏥] [💉] [🚬] [📋] [🔐]        ║
║ Filtered Tabs (showing only selected & matching search)        ║
╚════════════════════════════════════════════════════════════════╝
```

---

## 🔄 Data Flow Diagram

```
┌──────────────────────┐
│  User Input          │
│  - Types in search   │
│  - Clicks filters    │
│  - Clicks reset      │
└──────────┬───────────┘
           │
           ▼
   ┌───────────────────────────────────────┐
   │  State Update                         │
   │  searchQuery: "string"                │
   │  selectedFilters: ["id1", "id2", ...] │
   │  showFilterDropdown: boolean          │
   └───────────┬─────────────────────────┘
               │
               ▼
   ┌───────────────────────────────────────┐
   │  Filtering Logic                      │
   │  filteredTabs = tabs.filter(tab => {  │
   │    search match AND filter match      │
   │  })                                   │
   └───────────┬─────────────────────────┘
               │
               ▼
   ┌───────────────────────────────────────┐
   │  Rendered Output                      │
   │  - Search/Filter/Reset UI             │
   │  - Filtered Tab List                  │
   │  - No Results Message (if needed)     │
   └───────────────────────────────────────┘
```

---

## 🧩 Component Structure

```
PatientDashboard
├── State Variables
│   ├── searchQuery: string
│   ├── selectedFilters: string[]
│   └── showFilterDropdown: boolean
│
├── Filtering Logic
│   └── filteredTabs = calculated from tabs + state
│
├── Event Handlers
│   ├── handleFilterToggle()
│   ├── handleResetFilters()
│   └── handleFilterClick()
│
└── UI Components
    ├── Search Bar Input
    │   ├── Icon (Search)
    │   └── Input field
    │
    ├── Filter Button + Dropdown
    │   ├── Button with icon + count badge
    │   └── Dropdown with checkboxes
    │
    ├── Reset Button (conditional)
    │   └── Icon (RotateCcw)
    │
    ├── No Results Message (conditional)
    │   ├── Alert Icon
    │   └── Text message
    │
    └── Tab Navigation (using filteredTabs)
        └── Only shows tabs that match search + filters
```

---

## 🔍 Search Logic Visual

```
Input: User types "med"
       tabs = ["Overview", "Patient", "Medical", "Clinical", ...]
       search = "med"

Process:
  "Overview".toLowerCase().includes("med")    → false ✗
  "Patient".toLowerCase().includes("med")     → false ✗
  "Medical".toLowerCase().includes("med")     → true  ✓
  "Clinical".toLowerCase().includes("med")    → false ✗
  ...

Output: ["Medical"]
```

---

## 🔀 Filter Logic Visual

```
Input: User selects "Patient" and "Medical" in dropdown
       selectedFilters = ["identification", "medical-history"]

Process:
  Overview (overview) in selectedFilters       → false ✗
  Patient (identification) in selectedFilters  → true  ✓
  Medical (medical-history) in selectedFilters → true  ✓
  Clinical (clinical) in selectedFilters       → false ✗
  ...

Output: ["identification", "medical-history"]
```

---

## 🔗 Combined Logic Visual

```
Step 1: Search + Filter Selection
  ├── searchQuery = "med"
  └── selectedFilters = ["identification", "medical-history", "clinical"]

Step 2: Apply Search Filter
  "medical".includes("med") → true ✓
  "clinical".includes("med") → false ✗
  
Step 3: Apply Category Filter
  "medical" in selectedFilters → true ✓
  "clinical" in selectedFilters → true ✓

Step 4: Combine (AND logic)
  "medical": search ✓ AND filter ✓ → SHOW
  "clinical": search ✗ AND filter ✓ → HIDE

Output: ["Medical"] only
```

---

## 📱 Responsive Layout

### Mobile (< 640px)
```
┌─────────────┐
│ [🔍 Search] │
│   (full)    │
├─────────────┤
│ [Filter]    │
│ [Reset]     │
└─────────────┘
(Stacked vertically)
```

### Tablet (640px - 1024px)
```
┌──────────────────────────┐
│ [🔍 Search....] [Filter] │
│ [Reset]                  │
└──────────────────────────┘
(Flexible layout)
```

### Desktop (> 1024px)
```
┌──────────────────────────────────────┐
│ [🔍 Search...] [Filter (11)] [Reset] │
└──────────────────────────────────────┘
(All in one row, right-aligned)
```

---

## 🎨 Color & Styling Guide

### Search Bar
```
┌──────────────────────────┐
│ 🔍 Search tabs...        │  ← Icon + placeholder text
└──────────────────────────┘
  Light background, subtle border
  Focus: Primary color ring
```

### Filter Button
```
┌──────────────────┐
│ 🔗 Filter (11)  │  ← Icon + label + count badge
└──────────────────┘
  Hover: Accent background
  Count in gray (muted foreground)
```

### Filter Dropdown
```
┌──────────────────────┐
│ ☑ Overview           │  ← Checked checkbox
│ ☐ Patient            │  ← Unchecked checkbox
│ ☑ Medical            │
│ ☑ Clinical           │
│ ☐ Lab                │
│ ...                  │
│ (scrollable)         │
└──────────────────────┘
  White background, subtle shadow
  Hover: Accent background on each item
  Max height: 256px (scrollable)
```

### Reset Button
```
┌────┐
│ ↻  │  ← Icon only
└────┘
  Icon-only design, minimal footprint
  Appears only when needed
  Hover: Accent background + foreground color
```

### No Results Message
```
        ⚠️
  No tabs match your
  search or filters

  Centered, alert icon + text
  Muted foreground color
```

---

## 🎯 State Transitions Diagram

```
Initial State
├─ searchQuery = ""
├─ selectedFilters = [all 11 tab IDs]
└─ showFilterDropdown = false
   ↓
   All 11 tabs shown

User Types "Medical" in Search
├─ searchQuery = "Medical"
├─ selectedFilters = [all 11 tab IDs] (unchanged)
└─ showFilterDropdown = false
   ↓
   Only "Medical" tab shown

User Clicks Filter Button
├─ searchQuery = "Medical" (unchanged)
├─ selectedFilters = [all 11 tab IDs] (unchanged)
└─ showFilterDropdown = true
   ↓
   Dropdown opens, showing all checkboxes (all checked)

User Unchecks "Lab" in Dropdown
├─ searchQuery = "Medical" (unchanged)
├─ selectedFilters = [all except "lab"]
└─ showFilterDropdown = true (stays open)
   ↓
   "Medical" tab still shown (matches search + filter)
   "Lab" tab hidden (unchecked in filter)

User Clicks Reset Button
├─ searchQuery = ""
├─ selectedFilters = [all 11 tab IDs]
└─ showFilterDropdown = false
   ↓
   All 11 tabs shown, search cleared, dropdown closed
```

---

## 🧪 Test Scenarios Visual

### Test 1: Basic Search
```
Action: Type "Patient"
┌─────────────────────────────────────┐
│ [🔍 Patient..................] [..] │
└─────────────────────────────────────┘
        ↓
Result: Only "Patient" tab shown
┌──────┐
│ 👤   │
└──────┘
```

### Test 2: Multi-Select Filter
```
Action: Click Filter, uncheck all except "Medical" and "Lab"
┌─────────────────────────────────────┐
│ [🔍...................] [Filter (2)] │
└─────────────────────────────────────┘
        ↓
Result: Only "Medical" and "Lab" tabs shown
┌──────┐  ┌──────┐
│ ❤️   │  │ 🔬   │
└──────┘  └──────┘
```

### Test 3: Combined Search + Filter
```
Action: 
  1. Filter: Select only "Medical", "Lab", "Clinical"
  2. Search: Type "med"

┌──────────────────────────────────────┐
│ [🔍 med.....................] [..] │
└──────────────────────────────────────┘
        ↓
Result: Only "Medical" shown
        (search "med" matches Medical ✓)
        (Lab & Clinical don't contain "med" ✗)
┌──────┐
│ ❤️   │
└──────┘
```

### Test 4: No Results
```
Action: 
  1. Filter: Uncheck ALL
  2. Or Search: Type "xyz"

        ↓
Result: No Results Message
  ┌────────────────────────┐
  │        ⚠️               │
  │ No tabs match your     │
  │ search or filters      │
  └────────────────────────┘
```

### Test 5: Reset
```
Action: Click Reset Button (↻)

Before:
┌──────────────────────────────────────┐
│ [🔍 med....................] [Filter] │
│ (search active, some filters off)    │
└──────────────────────────────────────┘

After:
┌──────────────────────────────────────┐
│ [🔍 ........................] [..    │
│ (all cleared, all tabs shown)        │
└──────────────────────────────────────┘
```

---

## 📊 State Management Matrix

| Scenario | searchQuery | selectedFilters | showDropdown | Result |
|----------|-------------|-----------------|--------------|--------|
| Initial | `""` | All 11 | `false` | All tabs |
| Search | `"med"` | All 11 | `false` | Medical only |
| Filter | `""` | Lab only | `true` | Lab only |
| Both | `"med"` | Lab, Prescriptions | `true` | None (no match) |
| Reset | `""` | All 11 | `false` | All tabs |

---

## 🔐 Immutability Patterns Used

### Filter Toggle (Toggle, Don't Mutate)
```typescript
// ✅ CORRECT (Immutable)
setSelectedFilters(prev =>
  prev.includes(tabId)
    ? prev.filter(id => id !== tabId)
    : [...prev, tabId]
);

// ❌ WRONG (Mutates state)
selectedFilters.push(tabId);
setSelectedFilters(selectedFilters);
```

### Reset Filters (Create New Array)
```typescript
// ✅ CORRECT (Immutable)
setSelectedFilters(tabs.map(t => t.id));

// ❌ WRONG (References might be stale)
setSelectedFilters(tabs);
```

---

## 🎬 User Interaction Flow

```
1. Page Loads
   ↓
   searchQuery = ""
   selectedFilters = [all tabs]
   showDropdown = false
   ↓
   DISPLAY: All 11 tabs

2. User Types in Search
   ↓
   searchQuery updated
   ↓
   filteredTabs recalculated
   ↓
   DISPLAY: Matching tabs only

3. User Clicks Filter Button
   ↓
   showDropdown = true
   ↓
   DISPLAY: Dropdown opens with checkboxes

4. User Unchecks Boxes
   ↓
   selectedFilters updated
   ↓
   filteredTabs recalculated
   ↓
   DISPLAY: Updated tabs

5. User Clicks Reset
   ↓
   searchQuery = ""
   selectedFilters = [all tabs]
   showDropdown = false
   ↓
   DISPLAY: All 11 tabs

6. User Clicks Tab
   ↓
   activeTab updated
   ↓
   DISPLAY: Tab content
```

---

## 💡 Key Visual Indicators

| Element | Meaning |
|---------|---------|
| ✓ Checkbox checked | Tab is included in filter |
| ☐ Checkbox empty | Tab is excluded from filter |
| `(11)` Badge | Count of selected filters |
| ↻ Icon | Reset/undo action |
| ⚠️ Alert icon | No results/error state |
| 🔍 Search icon | Search field |
| 🔗 Filter icon | Filter dropdown |
| Hover state | Interactive element |
| Focus ring | Keyboard navigation |

---

## 🚀 Performance Visual

```
User Types: "Medical"
        ↓ (Instant)
Search input updates
        ↓ (< 1ms)
filteredTabs recalculates
        ↓ (< 1ms)
UI re-renders
        ↓ (< 16ms)
Result shows on screen ← Total: < 20ms (60fps)
```

