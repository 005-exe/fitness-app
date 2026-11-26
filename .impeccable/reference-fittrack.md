# FitTrack Design System Reference

> Extracted from `fittrack-main/frontend` (Expo Router + React Native)

---

## Color Palette

### Light Mode
| Token | Hex | Usage |
|-------|-----|-------|
| `text` | `#111827` | Primary text (near-black) |
| `background` | `#FFFFFF` | Screen background |
| `backgroundElement` | `#F3F4F6` | Card/element background |
| `backgroundSelected` | `#E5E7EB` | Pressed/selected states, dividers, track backgrounds |
| `textSecondary` | `#6B7280` | Muted text, labels, inactive icons |
| `card` | `#FFFFFF` | Card surface (same as background) |
| `primary` | `#22C55E` | Brand green — CTAs, active tab, switches |
| `primaryDark` | `#16A34A` | Icon accents on cards, badge icons |
| `accent` | `#FBBF24` | Amber — premium badges, streak flame |
| `danger` | `#EF4444` | Errors, logout button, notification badges |
| `info` | `#3B82F6` | Info links, secondary actions |

### Dark Mode
| Token | Hex | Usage |
|-------|-----|-------|
| `text` | `#F8FAFC` | Primary text (near-white) |
| `background` | `#0F172A` | Screen background (slate-950) |
| `backgroundElement` | `#1E293B` | Card/element background (slate-800) |
| `backgroundSelected` | `#334155` | Pressed/selected, dividers (slate-700) |
| `textSecondary` | `#94A3B8` | Muted text (slate-400) |
| `card` | `#1E293B` | Card surface |
| `primary` | `#22C55E` | Same green — works on both backgrounds |
| `primaryDark` | `#16A34A` | Same |
| `accent` | `#FBBF24` | Same |
| `danger` | `#EF4444` | Same |
| `info` | `#3B82F6` | Same |

**Note:** Primary/accent/danger/info are identical in both modes — only neutrals shift.

---

## Typography

### Font Families (Platform-specific)
```ts
// iOS
sans: 'system-ui'          // San Francisco
serif: 'ui-serif'
rounded: 'ui-rounded'
mono: 'ui-monospace'

// Android / Default
sans: 'normal'             // Roboto
serif: 'serif'
rounded: 'normal'
mono: 'monospace'

// Web (CSS variables)
sans: 'var(--font-display)'   // Spline Sans → Inter → system
mono: 'var(--font-mono)'
rounded: 'var(--font-rounded)' // SF Pro Rounded fallbacks
serif: 'var(--font-serif)'
```

### Text Type Scale (from `ThemedText`)
| Type | Font Size | Line Height | Weight | Use Case |
|------|-----------|-------------|--------|----------|
| `title` | 48 | 52 | 600 | Hero/large headings |
| `subtitle` | 18 | 26 | 600 | Section headers |
| `default` | 16 | 24 | 500 | Body text |
| `small` | 14 | 20 | 500 | Labels, metadata |
| `smallBold` | 14 | 20 | 700 | Emphasized labels |
| `link` | 14 | 30 | 500 | Text links |
| `linkPrimary` | 14 | 30 | 500 | Primary links (blue `#3c87f7`) |
| `code` | 12 | — | 500/700 | Monospace snippets |

### Screen Title Style (from `TitleStyles.screenTitle`)
- **Font:** 20px, weight 900, letter-spacing 3
- **Color:** Carbon `#111827` (hardcoded, not theme-aware)
- **Background:** Primary green `#22C55E` (hardcoded)
- **Padding:** H 16 / V 8 (`Spacing.three` / `Spacing.two`)
- **Shape:** Rectangular band, no border radius

---

## Spacing Scale
```ts
half: 2   // 2px
one: 4    // 4px
two: 8    // 8px
three: 16 // 16px  ← standard card padding, gap
four: 24  // 24px  ← screen content padding
five: 32  // 32px
six: 64   // 64px  ← bottom padding on long screens
```

**Common patterns:**
- Screen content padding: `Spacing.four` (24px)
- Card internal padding: `Spacing.three` (16px)
- Card gap: `Spacing.one`–`Spacing.three` (8–16px)
- Element gap: `Spacing.two` (8px) or `Spacing.three` (16px)

---

## Card / Container Style

### Universal Card Properties
| Property | Value | Notes |
|----------|-------|-------|
| `borderRadius` | `0` | **Fully rectangular** — no rounded corners anywhere |
| `backgroundColor` | `theme.backgroundElement` | `#F3F4F6` / `#1E293B` |
| `padding` | `Spacing.three` (16px) | Consistent across all cards |
| `gap` | `Spacing.one`–`Spacing.three` | Vertical rhythm inside card |

### Divider
- Height: `1px` (StyleSheet.hairlineWidth on some rows)
- Color: `theme.backgroundSelected` (`#E5E7EB` / `#334155`)
- Used between card sections, list rows, stat cards

### Buttons
| Style | Properties |
|-------|------------|
| **Primary CTA** | `borderRadius: 0`, `backgroundColor: theme.primary`, `paddingVertical: 16px`, text: white, weight 800, letter-spacing 1 |
| **Ghost/Outline** | `borderRadius: 0`, `borderWidth: 1`, `borderColor: theme.danger` (logout) |
| **Quick Links** | `borderRadius: 0`, `backgroundColor: theme.backgroundElement`, 47% width, icon + label centered |

### Progress Track
- Height: 12px
- `borderRadius: 0` (rectangular)
- Background: `theme.backgroundSelected`
- Fill: `theme.primary`, `borderRadius: 0`

### Badges (notification count, premium)
- `borderRadius: 0` (rectangular pill)
- Min-width 18px, height 18px
- Background: `theme.danger` or `#FEF3C7` (amber-50)
- Text: 10px, weight 800, white or `#92400E` (amber-900)

---

## Tab Bar Layout

### Structure
- **4 tabs** in fixed order: **Inicio** · **Rutinas** · **Stats** · **Perfil**
- **Expo Router Tabs** with `headerShown: false`
- Icons from `@expo/vector-icons` → **Ionicons**

### Tab Configuration
| Tab | Name | Icon | Label |
|-----|------|------|-------|
| 1 | `index` | `home` | Inicio |
| 2 | `routines` | `barbell` | Rutinas |
| 3 | `stats` | `stats-chart` | Stats |
| 4 | `profile` | `person` | Perfil |

### Styling
```ts
tabBarActiveTintColor: colors.primary      // #22C55E
tabBarInactiveTintColor: colors.textSecondary  // #6B7280 / #94A3B8
tabBarStyle: { backgroundColor: colors.background }  // #FFFFFF / #0F172A
```
- No custom tab bar height (uses platform default)
- No indicator line or background pill on active tab
- Icon size driven by `size` prop from router

---

## Key Design Decisions Summary

1. **Zero border radius** — Entirely rectangular design language (cards, buttons, tracks, badges, tabs)
2. **Green primary** — `#22C55E` used consistently for CTAs, active states, progress fills
3. **Carbon text on green title band** — Hardcoded `#111827` on `#22C55E` for screen headers
4. **Two neutral backgrounds** — `background` (screen) vs `backgroundElement` (cards)
5. **Spacing multiples of 8** — 4px base unit, cards use 16px, screens use 24px
6. **Platform-native fonts** — No custom font loading; uses system UI fonts + Spline Sans on web
7. **Dark mode via color scheme hook** — All colors semantic, swap automatically
8. **Premium accent = Amber** — `#FBBF24` / `#FEF3C7` / `#92400E` for upsell elements

---

## File Map for Reference
```
src/constants/theme.ts          → Colors, Fonts, Spacing, TitleStyles
src/components/themed-view.tsx  → ThemedView (backgroundColor by type)
src/components/themed-text.tsx  → ThemedText (type scale, themeColor)
src/components/divider.tsx      → 1px themed divider
src/app/(tabs)/_layout.tsx      → Tab bar config (4 tabs, Ionicons)
src/app/(tabs)/index.tsx        → Home screen (cards, progress, quick links)
src/app/(tabs)/routines.tsx     → Routines list (cards, favorite, premium upsell)
src/app/(tabs)/stats.tsx        → Stats (bar chart, stat cards grid)
src/app/(tabs)/profile.tsx      → Profile (user card, switches, menu links)
src/global.css                  → Web font CSS variables
```