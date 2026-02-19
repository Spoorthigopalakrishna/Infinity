# Symptom Checker - Visual & Styling Quick Reference

## Color Palette Applied

### Primary Actions & Interactive Elements
```
Color: Cyan (Primary)
Hex: #00D9FF (from hsl(180, 100%, 50%))
Usage: 
  - Active buttons
  - Primary form inputs (focus state)
  - Progress indicators
  - Link highlights
  - Checkmarks on selected items

Focus Style: shadow-glow-sm (glow effect)
Hover State: Slightly darker with box-shadow
```

### Secondary & Backgrounds
```
Color: Dark Blue
Hex: #1a2d38 (from hsl(210, 30%, 12%))
Usage:
  - Card backgrounds
  - Form section backgrounds
  - Secondary UI elements
```

### Status Colors
```
Success (Green):
  Hex: #2dd4bf (hsl(160, 84%, 39%))
  Usage: Success messages, completed indicators, valid states
  Background: bg-success/10 (10% opacity)
  Border: border-success/30 (30% opacity)

Warning (Orange/Yellow):
  Hex: #ffb81c (hsl(38, 92%, 50%))
  Usage: Severe symptoms, important warnings
  Background: bg-warning/10
  Border: border-warning/30

Destructive (Red):
  Hex: #ff0000 (hsl(0, 72%, 51%))
  Usage: Errors, critical alerts
  Background: bg-destructive/5
  Border: border-destructive

Info (Cyan):
  Same as primary, used for informational alerts
```

### Text Colors
```
Foreground (Main Text):
  Hex: #f0f7ff (hsl(180, 100%, 95%))
  Usage: All body text

Muted Foreground (Secondary Text):
  Hex: #8ca3b8 (hsl(180, 20%, 55%))
  Usage: Helper text, descriptions, secondary information
```

---

## Component Styling Guide

### Buttons

**Primary Button** (.btn-primary)
```
Background: Cyan (hsl(180, 100%, 50%))
Text: Black (#000000)
Padding: px-6 py-3
Border Radius: 0.75rem
Font Weight: Semibold
Hover Effect: 
  - Box shadow: var(--shadow-glow)
  - Transform: translateY(-1px)
Disabled: opacity-50 cursor-not-allowed
```

**Secondary Button** (.btn-secondary)
```
Background: Dark Blue (hsl(210, 25%, 18%))
Text: Cyan foreground
Padding: px-6 py-3
Border Radius: 0.75rem
Hover: bg-secondary/80
```

**Outline Button** (.btn-secondary with variant="outline")
```
Background: Transparent
Border: 1px border-border
Text: Foreground
Hover: Border-primary/50 background
```

### Form Inputs

**Medical Input** (.input-medical)
```
Padding: px-4 py-3.5
Border Radius: 0.75rem
Border: 1px border-border
Background: bg-card
Color: text-foreground
Placeholder: text-muted-foreground
Focus:
  - Ring: 2px focus:ring-primary
  - Border: transparent
Transition: all duration-200
```

### Cards & Containers

**Glass Card** (.glass-card)
```
Background: bg-card/80 backdrop-blur-sm
Border: 1px border-border/50
Padding: p-6 or p-8
Border Radius: 0.75rem
Box Shadow: var(--shadow-md)
```

**Stat Card** (.stat-card)
```
Background: bg-card
Border: 1px border-primary/30
Border Radius: 0.75rem
Padding: p-6
Hover Effect:
  - Box shadow: var(--shadow-glow)
  - Border: border-primary/50
Transition: all duration-300
```

**Stat Card Glow** (.stat-card-glow)
```
All of .stat-card PLUS:
Border: 2px border-primary
Box Shadow: var(--shadow-glow)
```

### Alert Boxes

**Error Alert** (Destructive)
```
Background: bg-destructive/5
Border: 2px border-destructive
Text Color: text-destructive
Padding: p-4
Border Radius: 0.75rem
Icon: AlertCircle (h-5 w-5)
```

**Success Alert** (Green)
```
Background: bg-success/10
Border: 2px border-success/30
Text Color: text-success
Padding: p-4
Border Radius: 0.75rem
Icon: CheckCircle2 or Check
```

**Warning Alert** (Orange)
```
Background: bg-warning/5
Border: 2px border-warning
Text Color: text-warning
Padding: p-4
Border Radius: 0.75rem
Icon: AlertCircle (h-5 w-5)
```

**Info Alert** (Cyan/Blue)
```
Background: bg-info/5
Border: 2px border-info/30
Text Color: text-info
Padding: p-4
Border Radius: 0.75rem
Icon: AlertCircle
```

### Progress Indicator

```
Steps Container:
  - flex justify-between mb-4
  - Separate step boxes with connecting lines

Step Box:
  - w-10 h-10 rounded-lg flex items-center justify-center font-bold
  - Current step: bg-primary text-primary-foreground shadow-glow-sm
  - Completed step: bg-success text-success-foreground
  - Pending step: bg-muted text-muted-foreground

Progress Bar:
  - Background: bg-muted/30
  - Fill: bg-gradient-primary
  - Height: h-1.5
  - Border Radius: rounded-full
  - Animation: transition-all duration-500 ease-out
  - Width: calculated based on current step
```

---

## Typography Scale

### Headings (Plus Jakarta Sans)

```
H1: 28-32px, Bold, font-display
   Usage: Main form title

H2: 20-24px, Bold, font-display
   Usage: Section titles (step headers)

H3: 16-18px, Semibold, font-display
   Usage: Subsection titles
```

### Body (Inter)

```
Body Large: 14-16px, Regular
   Usage: Primary body text

Body Regular: 12-14px, Regular
   Usage: Standard body text

Body Small: 12px, Regular
   Usage: Descriptions, helper text

Label: 12-14px, Semibold
   Usage: Form field labels

Caption: 12px, Regular, muted-foreground
   Usage: Additional notes, character counts
```

---

## Spacing System

```
Used units (in rem/px):
- gap-2 = 0.5rem (8px)
- gap-3 = 0.75rem (12px)
- gap-4 = 1rem (16px)
- gap-6 = 1.5rem (24px)

Padding:
- p-2 = 0.5rem (8px)
- p-3 = 0.75rem (12px)
- p-4 = 1rem (16px)
- p-6 = 1.5rem (24px)
- p-8 = 2rem (32px)

Margin:
- mb-2, mb-3, mb-4, mb-6, mb-8
- mt-1, mt-2, mt-3
- mx-auto for centering
```

---

## Responsive Breakpoints

```
Mobile First (default):
< 640px - Single column, stacked layout

Tablet (sm):
640px+ - Two columns where applicable

Desktop (md):
768px+ - Full layouts, multiple columns

Large Desktop (lg):
1024px+ - Optimized spacing, full features

Extra Large (xl):
1280px+ - Max-width containers

2XL:
1400px+ - Maximum width: 1400px
```

---

## Icons Used

All from **Lucide React**:

```
Navigation & Actions:
- ChevronLeft, ChevronRight - Navigation
- ChevronUp, ChevronDown - Expand/Collapse
- Check, CheckCircle2 - Confirmation
- X - Close/Remove
- ArrowLeft, ArrowRight - Back/Next

Status & Alert:
- AlertCircle - Alerts, warnings
- Stethoscope - Medical/symptoms
- Clock - Loading, time

Search & Input:
- Search - Search field icon

All icons: Sized with h-4 to h-6 classes
```

---

## Focus & Accessibility States

### Keyboard Focus
```
All interactive elements have:
- focus:outline-none
- focus:ring-2 focus:ring-primary
- focus:ring-offset-2 focus:ring-offset-background
```

### Hover States
```
Cards: hover:border-primary/50 hover:bg-primary/5
Buttons: Lifted (translateY(-1px)) with glow shadow
Checkboxes/Radio: Highlight on label hover
```

### Disabled State
```
All disabled elements:
- opacity-50
- cursor-not-allowed
- No hover effects
```

---

## Responsive Text Sizing

```
Desktop View:
- H2: text-2xl md:text-3xl
- H3: text-lg
- Body: text-sm (12-14px)

Mobile Optimizations:
- Larger touch targets: min-height: 44px
- Simplified layouts: Single column
- Reduced spacing on xs screens

Tablet Optimizations:
- Two-column grids
- Balanced padding
- Horizontal button layouts
```

---

## Common Component Examples

### Symptom Card
```tsx
<div className="flex items-start gap-4 p-4 rounded-lg bg-card/50 border border-border/30 hover:border-primary/50 transition-all">
  <div className="w-3 h-3 rounded-full bg-primary flex-shrink-0 mt-1" />
  <div className="flex-1">
    <p className="font-semibold text-foreground">Symptom Name</p>
    <p className="text-sm text-muted-foreground mt-1">Description</p>
  </div>
</div>
```

### Info Box
```tsx
<div className="bg-info/10 border-2 border-info/30 rounded-lg p-4">
  <p className="text-sm text-info font-medium">
    💡 <strong>Tip:</strong> Helpful information here
  </p>
</div>
```

### Radio Option
```tsx
<div className="flex items-start gap-3 p-3 rounded-lg bg-card border border-border/30 hover:border-primary/50 transition cursor-pointer">
  <RadioGroupItem value="option" id="option" className="mt-1" />
  <Label htmlFor="option" className="cursor-pointer flex-1">
    <span className="font-semibold text-foreground">Option Title</span>
    <p className="text-sm text-muted-foreground mt-0.5">Description</p>
  </Label>
</div>
```

---

## CSS Variables Reference

```css
:root {
  --background: 210 25% 8%;
  --foreground: 180 100% 95%;
  
  --card: 210 30% 12%;
  --primary: 180 100% 50%;
  --primary-foreground: 210 30% 8%;
  
  --secondary: 210 25% 18%;
  --secondary-foreground: 180 100% 90%;
  
  --muted: 210 25% 15%;
  --muted-foreground: 180 20% 55%;
  
  --accent: 180 100% 50%;
  --accent-foreground: 210 30% 8%;
  
  --destructive: 0 72% 51%;
  --success: 160 84% 39%;
  --warning: 38 92% 50%;
  --info: 180 100% 50%;
  
  --radius: 0.75rem;
  
  --gradient-primary: linear-gradient(135deg, hsl(180, 100%, 50%) 0%, hsl(180, 100%, 35%) 100%);
  
  --shadow-glow: 0 0 30px hsl(180 100% 50% / 0.3);
  --shadow-glow-sm: 0 0 15px hsl(180 100% 50% / 0.2);
}
```

---

## Performance Tips

✅ Use Tailwind classes instead of custom CSS
✅ Use semantic color variables (primary, success, warning)
✅ Apply transitions only to transform/opacity
✅ Use max-height for scrollable sections
✅ Optimize images and icons (use SVG)
✅ Lazy load heavy components if needed

---

## Migration Checklist

When applying to other forms:

- [ ] Replace all gray colors with design system colors
- [ ] Update card backgrounds to `glass-card`
- [ ] Replace all borders with `border-border`
- [ ] Update button styles to use `btn-primary`
- [ ] Apply `input-medical` to form inputs
- [ ] Use semantic color classes for status
- [ ] Update alert boxes to match the 4 alert types
- [ ] Ensure all text uses proper contrast colors
- [ ] Add focus states to interactive elements
- [ ] Test responsive design on mobile/tablet
- [ ] Verify icon sizes and colors
- [ ] Check accessibility with color contrast tools

