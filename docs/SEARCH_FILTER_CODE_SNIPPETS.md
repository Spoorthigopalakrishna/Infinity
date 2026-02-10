# Search & Filter - Code Snippet Reference

## 🔧 State Initialization

### State Variables
```typescript
// Search query input state
const [searchQuery, setSearchQuery] = useState('');

// Selected filter IDs (default: all tabs selected)
const [selectedFilters, setSelectedFilters] = useState<string[]>(
  tabs.map(t => t.id)
);

// Toggle for filter dropdown visibility
const [showFilterDropdown, setShowFilterDropdown] = useState(false);
```

**Location:** Lines 70-72 in PatientDashboard.tsx

---

## 🔍 Filtering Logic

### Combined Filter Calculation
```typescript
const filteredTabs = tabs.filter(tab => {
  const matchesSearch = tab.label.toLowerCase()
    .includes(searchQuery.toLowerCase());
  const matchesFilter = selectedFilters.includes(tab.id);
  return matchesSearch && matchesFilter;
});
```

**Location:** Lines 105-112 in PatientDashboard.tsx

**Explanation:**
- `matchesSearch`: Check if tab label contains search query (case-insensitive)
- `matchesFilter`: Check if tab ID is in selected filters
- Both conditions must be true (AND operator)

---

## ⚙️ Event Handlers

### 1. Toggle Filter Selection
```typescript
const handleFilterToggle = (tabId: string) => {
  setSelectedFilters(prev =>
    prev.includes(tabId)
      ? prev.filter(id => id !== tabId)
      : [...prev, tabId]
  );
};
```

**Location:** Lines 118-125 in PatientDashboard.tsx

**Usage:** Called when user clicks checkbox in filter dropdown

---

### 2. Reset All Filters
```typescript
const handleResetFilters = () => {
  setSearchQuery('');
  setSelectedFilters(tabs.map(t => t.id));
  setShowFilterDropdown(false);
};
```

**Location:** Lines 131-136 in PatientDashboard.tsx

**Usage:** Called when user clicks reset button (↻)

---

### 3. Prevent Dropdown Close
```typescript
const handleFilterClick = (e: React.MouseEvent) => {
  e.stopPropagation();
};
```

**Location:** Lines 142-144 in PatientDashboard.tsx

**Usage:** Called on dropdown container to keep it open when clicking inside

---

## 🎨 UI Components

### Search Bar
```tsx
<div className="relative w-full sm:flex-1 max-w-xs">
  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
  <input
    type="text"
    placeholder="Search tabs..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full pl-10 pr-3 py-2 text-sm border border-border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
  />
</div>
```

**Location:** Lines 748-759 in PatientDashboard.tsx

**Features:**
- Search icon positioned inside input
- Responsive width
- Focus ring for accessibility
- Real-time onChange handler

---

### Filter Button
```tsx
<button
  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-md bg-background hover:bg-accent transition-colors"
>
  <Filter className="h-4 w-4" />
  <span className="text-xs font-medium">Filter</span>
  <span className="text-xs text-muted-foreground">({selectedFilters.length})</span>
</button>
```

**Location:** Lines 762-770 in PatientDashboard.tsx

**Features:**
- Icon + label + count badge
- Toggle dropdown on click
- Shows number of selected filters

---

### Filter Dropdown
```tsx
{showFilterDropdown && (
  <div
    onClick={handleFilterClick}
    className="absolute top-full left-0 mt-1 w-56 bg-card border border-border rounded-md shadow-lg z-50 max-h-64 overflow-y-auto"
  >
    <div className="p-3 space-y-2">
      {tabs.map(tab => (
        <label
          key={tab.id}
          className="flex items-center gap-2 p-2 rounded hover:bg-accent cursor-pointer transition-colors"
        >
          <input
            type="checkbox"
            checked={selectedFilters.includes(tab.id)}
            onChange={() => handleFilterToggle(tab.id)}
            className="rounded border-border cursor-pointer"
          />
          <span className="text-sm text-foreground flex-1">{tab.label}</span>
        </label>
      ))}
    </div>
  </div>
)}
```

**Location:** Lines 772-799 in PatientDashboard.tsx

**Features:**
- Conditional rendering (only when dropdown open)
- Click handler prevents dropdown from closing
- Scrollable container (max-h-64)
- Checkbox for each tab
- Hover states on labels

---

### Reset Button
```tsx
{(searchQuery || selectedFilters.length !== tabs.length) && (
  <button
    onClick={handleResetFilters}
    title="Reset filters"
    className="flex items-center gap-1 px-3 py-2 text-sm border border-border rounded-md bg-background hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
  >
    <RotateCcw className="h-4 w-4" />
  </button>
)}
```

**Location:** Lines 801-811 in PatientDashboard.tsx

**Features:**
- Conditional rendering (only appears when needed)
- Icon-only design
- Tooltip on hover
- Triggers reset handler

---

### No Results Message
```tsx
{filteredTabs.length === 0 && (
  <div className="text-center py-4">
    <AlertCircle className="h-5 w-5 text-muted-foreground mx-auto mb-2" />
    <p className="text-sm text-muted-foreground">
      No tabs match your search or filters
    </p>
  </div>
)}
```

**Location:** Lines 813-819 in PatientDashboard.tsx

**Features:**
- Conditional rendering (only when no results)
- Alert icon + message
- Centered, user-friendly text

---

### Filtered Tab Navigation
```tsx
{/* Tab Navigation */}
<TabsList className="grid w-full grid-cols-3 md:grid-cols-6 lg:grid-cols-11 gap-1 mb-6 h-auto p-2">
  {filteredTabs.map(tab => {
    const Icon = tab.icon;
    return (
      <TabsTrigger
        key={tab.id}
        value={tab.id}
        className="text-xs flex flex-col items-center gap-1 py-2"
      >
        <Icon className="h-4 w-4" />
        <span className="hidden sm:inline text-xs">{tab.label.split(' ')[0]}</span>
      </TabsTrigger>
    );
  })}
</TabsList>
```

**Location:** Lines 821-835 in PatientDashboard.tsx

**Key Change:** Uses `filteredTabs` instead of `tabs` for rendering

---

## 📋 Complete UI Section

### Full Search & Filter Container
```tsx
{/* Search & Filter Controls */}
<div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
  {/* Search Bar */}
  <div className="relative w-full sm:flex-1 max-w-xs">
    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
    <input
      type="text"
      placeholder="Search tabs..."
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      className="w-full pl-10 pr-3 py-2 text-sm border border-border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
    />
  </div>

  {/* Filter Dropdown & Reset Controls */}
  <div className="flex gap-2 w-full sm:w-auto">
    {/* Filter Dropdown */}
    <div className="relative">
      <button
        onClick={() => setShowFilterDropdown(!showFilterDropdown)}
        className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-md bg-background hover:bg-accent transition-colors"
      >
        <Filter className="h-4 w-4" />
        <span className="text-xs font-medium">Filter</span>
        <span className="text-xs text-muted-foreground">({selectedFilters.length})</span>
      </button>

      {/* Filter Dropdown Menu */}
      {showFilterDropdown && (
        <div
          onClick={handleFilterClick}
          className="absolute top-full left-0 mt-1 w-56 bg-card border border-border rounded-md shadow-lg z-50 max-h-64 overflow-y-auto"
        >
          <div className="p-3 space-y-2">
            {tabs.map(tab => (
              <label
                key={tab.id}
                className="flex items-center gap-2 p-2 rounded hover:bg-accent cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedFilters.includes(tab.id)}
                  onChange={() => handleFilterToggle(tab.id)}
                  className="rounded border-border cursor-pointer"
                />
                <span className="text-sm text-foreground flex-1">{tab.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>

    {/* Reset Button */}
    {(searchQuery || selectedFilters.length !== tabs.length) && (
      <button
        onClick={handleResetFilters}
        title="Reset filters"
        className="flex items-center gap-1 px-3 py-2 text-sm border border-border rounded-md bg-background hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
      >
        <RotateCcw className="h-4 w-4" />
      </button>
    )}
  </div>
</div>

{/* No Results Message */}
{filteredTabs.length === 0 && (
  <div className="text-center py-4">
    <AlertCircle className="h-5 w-5 text-muted-foreground mx-auto mb-2" />
    <p className="text-sm text-muted-foreground">
      No tabs match your search or filters
    </p>
  </div>
)}
```

**Location:** Lines 745-819 in PatientDashboard.tsx

---

## 🎨 Imports Required

```typescript
import {
  User,
  Heart,
  Stethoscope,
  Microscope,
  Pill,
  Hospital,
  Syringe,
  Cigarette,
  FileCheck,
  Lock,
  Download,
  Plus,
  Calendar,
  Clock,
  TrendingUp,
  FileText,
  Edit2,
  Save,
  X,
  Phone,
  MapPin,
  AlertCircle,
  Search,      // NEW
  Filter,      // NEW
  RotateCcw,   // NEW
} from 'lucide-react';
```

**Location:** Lines 4-31 in PatientDashboard.tsx

---

## 📊 Usage Examples

### Example 1: Search for "Medical"
```typescript
// User types "medical" in search bar
// State updates
setSearchQuery('medical');

// Filter calculation
filteredTabs = tabs.filter(tab => {
  return 'medical'.toLowerCase().includes('medical') &&     // ✓
         selectedFilters.includes(tab.id);                  // ✓ (if selected)
});

// Result: ["Medical"] tab shown
```

### Example 2: Select Multiple Filters
```typescript
// User clicks checkboxes for "Patient" and "Medical"
// handleFilterToggle is called twice
handleFilterToggle('identification');  // Add Patient
handleFilterToggle('medical-history'); // Add Medical

// State after both
selectedFilters = ['overview', 'identification', 'medical-history', ...]

// All other tabs are still selected, just these two highlighted
```

### Example 3: Combined Search + Filter
```typescript
// State
searchQuery = 'med';
selectedFilters = ['identification', 'medical-history', 'clinical'];

// Filter calculation for each tab
// "Patient": 'patient'.includes('med') ✗ → HIDE
// "Medical": 'medical'.includes('med') ✓ && in filters ✓ → SHOW
// "Clinical": 'clinical'.includes('med') ✗ → HIDE

// Result: Only "Medical" shown
```

### Example 4: Reset Everything
```typescript
// User clicks Reset button
handleResetFilters();

// Sets
searchQuery = '';
selectedFilters = ['overview', 'identification', 'medical-history', ...]; // All
showFilterDropdown = false;

// Result: All 11 tabs shown, search cleared
```

---

## 🔗 Key Integration Points

### 1. Replace `tabs` with `filteredTabs` in Tab Navigation
```diff
- {tabs.map(tab => {
+ {filteredTabs.map(tab => {
    const Icon = tab.icon;
    return (
      <TabsTrigger
        key={tab.id}
        value={tab.id}
        className="text-xs flex flex-col items-center gap-1 py-2"
      >
```

### 2. Keep Original `tabs` Array for Filter Options
```typescript
// Original tabs array remains unchanged
const tabs: TabConfig[] = [
  { id: 'overview', label: 'Overview', icon: Calendar },
  { id: 'identification', label: 'Patient', icon: User },
  // ... all 11 tabs
];

// Used in filter dropdown
{tabs.map(tab => (
  <label key={tab.id}>
    <input
      checked={selectedFilters.includes(tab.id)}
      onChange={() => handleFilterToggle(tab.id)}
    />
    <span>{tab.label}</span>
  </label>
))}
```

### 3. Event Binding
```typescript
// Search
<input onChange={(e) => setSearchQuery(e.target.value)} />

// Filter toggle
<input onChange={() => handleFilterToggle(tab.id)} />

// Reset
<button onClick={handleResetFilters} />

// Dropdown close prevention
<div onClick={handleFilterClick} />
```

---

## 🚀 Performance Optimization Notes

### Current Implementation
```typescript
// Recalculates every render (acceptable for 11 tabs)
const filteredTabs = tabs.filter(tab => {
  const matchesSearch = tab.label.toLowerCase().includes(searchQuery.toLowerCase());
  const matchesFilter = selectedFilters.includes(tab.id);
  return matchesSearch && matchesFilter;
});
```

### Future Optimization (if needed)
```typescript
// Memoized version for large tab lists
const filteredTabs = useMemo(
  () => tabs.filter(tab => {
    const matchesSearch = tab.label.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilters.includes(tab.id);
    return matchesSearch && matchesFilter;
  }),
  [tabs, searchQuery, selectedFilters]
);
```

---

## 🧪 Testing Snippets

### Test Search
```typescript
// Simulate user typing
fireEvent.change(searchInput, { target: { value: 'medical' } });
expect(screen.queryByText('Medical')).toBeInTheDocument();
expect(screen.queryByText('Patient')).not.toBeInTheDocument();
```

### Test Filter
```typescript
// Simulate checkbox click
fireEvent.click(patientCheckbox);
expect(selectedFilters).toContain('identification');
```

### Test Reset
```typescript
// Simulate reset click
fireEvent.click(resetButton);
expect(searchQuery).toBe('');
expect(selectedFilters.length).toBe(11);
```

---

## 📝 Code Comments

```typescript
// ===== SEARCH & FILTER STATE =====
const [searchQuery, setSearchQuery] = useState('');
const [selectedFilters, setSelectedFilters] = useState<string[]>(tabs.map(t => t.id));
const [showFilterDropdown, setShowFilterDropdown] = useState(false);

// ===== FILTERING LOGIC =====
/**
 * Filters tabs based on:
 * 1. Search query (case-insensitive label matching)
 * 2. Selected category filters (multi-select)
 * 
 * Both conditions must be true for a tab to be included.
 */
const filteredTabs = tabs.filter(tab => {
  const matchesSearch = tab.label.toLowerCase().includes(searchQuery.toLowerCase());
  const matchesFilter = selectedFilters.includes(tab.id);
  return matchesSearch && matchesFilter;
});

// ===== EVENT HANDLERS =====
/**
 * Toggle individual filter selection
 */
const handleFilterToggle = (tabId: string) => {
  // ... implementation
};
```

