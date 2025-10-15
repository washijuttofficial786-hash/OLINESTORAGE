# 📱 Responsive Design - Quick Reference

## Visual Breakpoints

```
┌─────────────────────────────────────────────────────────────┐
│                    DEVICE BREAKPOINTS                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  📱 Mobile Portrait      │ ≤ 480px                          │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━│
│  • Font: 14px                                                │
│  • Padding: 10px                                             │
│  • Single column layout                                      │
│  • Stacked buttons (full width)                              │
│  • 2-3 items per row (vault grid)                           │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  📱 Mobile Landscape     │ 481px - 768px                    │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━│
│  • Font: 15px                                                │
│  • Padding: 15px                                             │
│  • Flexible grid                                             │
│  • 3-4 items per row                                         │
│  • Compact spacing                                           │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  📲 Tablet               │ 769px - 1024px                   │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━│
│  • Font: 16px (default)                                      │
│  • Padding: 25px                                             │
│  • Multi-column layout                                       │
│  • 4-5 items per row                                         │
│  • Comfortable spacing                                       │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  💻 Desktop              │ 1025px - 1440px                  │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━│
│  • Font: 16px                                                │
│  • Padding: 30px                                             │
│  • Wide layout                                               │
│  • 5-6 items per row                                         │
│  • Enhanced features                                         │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  🖥️  Large Desktop       │ ≥ 1441px                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━│
│  • Font: 16px                                                │
│  • Max width: 1100px                                         │
│  • 6-7 items per row                                         │
│  • Optimized spacing                                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Calculator Layout

### Mobile (≤ 480px)
```
┌─────────────┐
│   Display   │ ← 1.8em font
├─────────────┤
│ [7][8][9][÷]│ ← 15px padding
│ [4][5][6][×]│ ← 8px gap
│ [1][2][3][-]│
│ [ 0 ][.][+]│
│     [=]     │
└─────────────┘
```

### Desktop (≥ 1025px)
```
┌─────────────────┐
│     Display     │ ← 2.5em font
├─────────────────┤
│ [7] [8] [9] [÷] │ ← 20px padding
│ [4] [5] [6] [×] │ ← 10px gap
│ [1] [2] [3] [-] │
│ [ 0  ] [.] [+]  │
│       [=]       │
└─────────────────┘
```

---

## Vault Layout

### Mobile (≤ 480px)
```
┌─────────────────────┐
│  🔒 Secure Vault    │
├─────────────────────┤
│      [Lock]         │ ← Full width
├─────────────────────┤
│      [Files]        │ ← Vertical
│       [Apps]        │    tabs
│    [Settings]       │
├─────────────────────┤
│  [Import Files]     │ ← Stacked
│  [Storage Info]     │    buttons
│   [Export All]      │
├─────────────────────┤
│ [📁][📁]            │ ← 2-3 per row
│ [📁][📁]            │
└─────────────────────┘
```

### Desktop (≥ 1025px)
```
┌─────────────────────────────────────────┐
│ 🔒 Secure Vault            [Lock]       │
├─────────────────────────────────────────┤
│   [Files]  [Apps]  [Settings]           │ ← Horizontal
├─────────────────────────────────────────┤
│ [Import] [Storage Info] [Export All]    │ ← Inline
├─────────────────────────────────────────┤
│ [📁] [📁] [📁] [📁] [📁] [📁]          │ ← 5-6 per row
│ [📁] [📁] [📁] [📁] [📁] [📁]          │
└─────────────────────────────────────────┘
```

---

## Component Sizing

### Touch Targets
```
Mobile:        Desktop:
┌────────┐    ┌──────┐
│        │    │      │
│  44px  │    │ auto │
│        │    │      │
└────────┘    └──────┘
Minimum size   Natural size
for touch      for mouse
```

### Grid Columns
```
Mobile (≤480px):     minmax(100px, 1fr)  → 2-3 items
Mobile (481-768px):  minmax(130px, 1fr)  → 3-4 items
Tablet (769-1024px): minmax(140px, 1fr)  → 4-5 items
Desktop (≥1025px):   minmax(160px, 1fr)  → 5-6 items
Large (≥1440px):     minmax(180px, 1fr)  → 6-7 items
```

---

## Common Device Sizes

### Smartphones
```
iPhone SE       : 320px  ━━━━━━━━━━━━━━━━━━━━━━━━━━
iPhone 12/13    : 375px  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
iPhone 14 Pro   : 390px  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
iPhone Plus     ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Samsung Galaxy  : 360-412px ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Tablets
```
iPad Mini       : 768px  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
iPad            : 810px  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
iPad Pro        : 1024px ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Desktop
```
Laptop          : 1366px ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Full HD         : 1920px ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Ultra-wide      : 2560px ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Media Query Cheat Sheet

### Width-Based
```css
/* Mobile Portrait */
@media (max-width: 480px) { }

/* Mobile Landscape & Small Tablets */
@media (min-width: 481px) and (max-width: 768px) { }

/* Tablets */
@media (min-width: 769px) and (max-width: 1024px) { }

/* Desktop */
@media (min-width: 1025px) { }

/* Large Desktop */
@media (min-width: 1440px) { }
```

### Orientation
```css
/* Portrait */
@media (orientation: portrait) { }

/* Landscape */
@media (orientation: landscape) { }

/* Short landscape (mobile horizontal) */
@media (max-height: 500px) and (orientation: landscape) { }
```

### Device Capabilities
```css
/* Touch devices */
@media (hover: none) and (pointer: coarse) { }

/* Mouse/trackpad */
@media (hover: hover) and (pointer: fine) { }

/* High resolution displays */
@media (-webkit-min-device-pixel-ratio: 2) { }
```

### User Preferences
```css
/* Reduced motion preference */
@media (prefers-reduced-motion: reduce) { }

/* Dark mode preference */
@media (prefers-color-scheme: dark) { }
```

---

## Testing Checklist

### ✅ Browsers
- [ ] Chrome (Desktop & Mobile)
- [ ] Safari (Desktop & iOS)
- [ ] Firefox (Desktop & Mobile)
- [ ] Edge (Desktop)
- [ ] Samsung Internet (Mobile)

### ✅ Devices
- [ ] iPhone (SE, 12, 13, 14 Pro)
- [ ] iPad (Mini, Standard, Pro)
- [ ] Android Phone (Galaxy, Pixel)
- [ ] Android Tablet
- [ ] Desktop (1080p, 1440p, 4K)

### ✅ Orientations
- [ ] Portrait mode
- [ ] Landscape mode
- [ ] Auto-rotate

### ✅ Interactions
- [ ] Touch gestures
- [ ] Mouse clicks
- [ ] Keyboard navigation
- [ ] Screen readers

---

## Quick Fixes

### Issue: Content Cut Off
```css
/* Add */
overflow-x: hidden;
```

### Issue: Text Too Small on Mobile
```css
/* Set base font size */
html { font-size: 14px; }
@media (min-width: 769px) {
    html { font-size: 16px; }
}
```

### Issue: Buttons Too Small to Tap
```css
/* Ensure minimum size */
button {
    min-height: 44px;
    min-width: 44px;
}
```

### Issue: Layout Breaks on Tablet
```css
/* Add tablet breakpoint */
@media (min-width: 769px) and (max-width: 1024px) {
    /* Tablet-specific styles */
}
```

---

## Performance Tips

### ✅ DO
- Use CSS Grid and Flexbox
- Minimize media queries
- Test on real devices
- Use mobile-first approach
- Optimize images for screen size

### ❌ DON'T
- Use fixed pixel widths
- Ignore touch targets
- Forget landscape mode
- Skip device testing
- Use too many breakpoints

---

## Summary

**The app is responsive across:**
- 📱 **5 device categories** (Mobile → Large Desktop)
- 🔄 **2 orientations** (Portrait & Landscape)
- 👆 **2 input methods** (Touch & Mouse)
- ♿ **Accessibility features** (Motion, High DPI)

**All automatically detected and optimized!** ✨

---

**For detailed information, see [RESPONSIVE_DESIGN_GUIDE.md](./RESPONSIVE_DESIGN_GUIDE.md)**
