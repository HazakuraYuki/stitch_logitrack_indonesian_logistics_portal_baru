---
name: LogiTrack Aggregator
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#464554'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#777586'
  outline-variant: '#c7c4d7'
  surface-tint: '#5148d7'
  primary: '#2a14b4'
  on-primary: '#ffffff'
  primary-container: '#4338ca'
  on-primary-container: '#c1beff'
  inverse-primary: '#c3c0ff'
  secondary: '#006a61'
  on-secondary: '#ffffff'
  secondary-container: '#86f2e4'
  on-secondary-container: '#006f66'
  tertiary: '#692400'
  on-tertiary: '#ffffff'
  tertiary-container: '#8f3400'
  on-tertiary-container: '#ffb393'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e3dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#100069'
  on-primary-fixed-variant: '#372abf'
  secondary-fixed: '#89f5e7'
  secondary-fixed-dim: '#6bd8cb'
  on-secondary-fixed: '#00201d'
  on-secondary-fixed-variant: '#005049'
  tertiary-fixed: '#ffdbcd'
  tertiary-fixed-dim: '#ffb597'
  on-tertiary-fixed: '#360f00'
  on-tertiary-fixed-variant: '#7d2d00'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  numeric-table:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-lg: 1.5rem
  margin: 1rem
  margin-md: 1.5rem
  margin-lg: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
  space-2xl: 2rem
---

## Brand & Style

The design system embodies a modern, high-efficiency logistics hub engineered for Indonesian B2B and e-commerce merchants. The aesthetic combines clean SaaS precision with robust operational clarity, establishing deep trust, speed, and immediate legibility across complex multi-carrier data, cash-on-delivery (COD) reconciliations, and tracking workflows.

Key characteristics:
- **Tone:** Professional, dependable, analytical, and structured.
- **Visual Style:** Modern Corporate SaaS with crisp borders, airy neutral backdrops, and deliberate functional accents.
- **Localization Context:** Built for Bahasa Indonesia interface conventions (concise table labels, explicit currency formatting `Rp 120.000`, clear status tags).

## Colors

The palette establishes an authoritative, reliable environment with targeted operational cues:
- **Primary (`#4338CA` - Indigo 700):** Anchors main actions, active states, key navigation indicators, and primary metrics.
- **Secondary / Accent (`#0D9488` - Teal 600):** Designates logistics workflows, tracking waypoints, batch actions, and courier performance markers.
- **Surfaces & Canvases (`#F8FAFC` & `#FFFFFF`):** High-clarity, fatigue-reducing background pairing tailored for data-dense operational tables.
- **Text & Structure (`#0F172A`, `#475569`, `#E2E8F0`):** Strict slate tiers ensuring crisp contrast ratios for financial figures and order numbers.
- **Semantic Accents (`#16A34A`, `#D97706`, `#DC2626`):** Dedicated to package lifecycles, COD disbursement statuses (*Terkirim*, *Tertahan*, *Gagal Kirim*).

## Typography

The typography leverages `Inter` across all tiers to maximize scanning speed in high-density tables and tracking timelines. 
- Waybill codes (Nomor Resi), tracking numbers, and COD values use tabular numbers (`font-variant-numeric: tabular-nums`) to prevent optical jitter across rows.
- Currency strings use strict Indonesian formats: `Rp` prefix followed by dot separators (`Rp 450.000`).
- Status labels and table headers utilize uppercase or strict medium/semibold weights (`label-sm`) for immediate structural division.

## Layout & Spacing

The layout is built around a flexible 12-column responsive grid anchored by a persistent vertical navigation drawer (collapsible on smaller screens) and an expansive operational data canvas.

- **Desktop (>=1280px):** 12-column fluid grid, 24px margins, 24px gutters. Dashboard metrics arranged in 4-column KPI cards; data tables occupy full remaining width.
- **Tablet (768px - 1279px):** 8-column layout, 24px margins, 16px gutters. KPI blocks reflow to 2x2 grids. Tables transition to horizontal scrolling containers with frozen resi/order columns.
- **Mobile (<768px):** 4-column layout, 16px margins, 12px gutters. Complex table entries collapse into modular stacked cards displaying courier badges, status chips, and parcel timelines.
- **Rhythm:** Spacing follows an 8pt architectural rhythm, utilizing 4px (`space-xs`) solely for compact table paddings, metadata gaps, and badge interior paddings.

## Elevation & Depth

Visual hierarchy uses a refined combination of 1px structural borders and soft, diffused ambient drop shadows to separate active operational cards from the canvas:

- **Base Layer:** Canvas sits at `#F8FAFC`.
- **Card & Table Surfaces:** Sits on `#FFFFFF` with a crisp 1px border (`#E2E8F0`).
- **Ambient Shadow (Card Rest):** `0px 1px 3px 0px rgba(15, 23, 42, 0.05), 0px 1px 2px -1px rgba(15, 23, 42, 0.05)`.
- **Interactive Shadow (Hover / Focus):** `0px 4px 6px -1px rgba(15, 23, 42, 0.07), 0px 2px 4px -2px rgba(15, 23, 42, 0.05)`.
- **Overlay & Flyout (Modals, Filter Menus, Resi Print Preview):** Elevated with `0px 10px 15px -3px rgba(15, 23, 42, 0.1), 0px 4px 6px -4px rgba(15, 23, 42, 0.05)` framed by `#E2E8F0`.

## Shapes

The interface maintains a disciplined 8px border-radius standard (`rounded-md` / `rounded-lg`) throughout all operational surfaces.
- **Form Controls & Buttons:** 8px (`0.5rem`) corner radius for standard interaction targets.
- **Badges & Status Chips:** 6px to fully pill-shaped (`9999px`) where minimal footprint is required inside compact table cells.
- **Cards & Data Tables:** 8px (`0.5rem`) outer boundary radius with matched interior clip paths.
- **Modals & Drawers:** 12px to 16px for prominent boundary delineation.

## Components

### Buttons
- **Primary:** Background `#4338CA`, label `#FFFFFF`, 8px radius, height 40px (desktop) / 36px (table-compact). Hover: `#3730A3`. Active: `#312E81`.
- **Secondary:** Background `#FFFFFF`, border 1px `#E2E8F0`, label `#0F172A`. Hover: `#F8FAFC`, border `#CBD5E1`.
- **Subtle / Ghost:** Background transparent, label `#475569`. Hover: `#F1F5F9`.

### Chips & Status Badges
- **Status "Terkirim" (Delivered):** Background `#DCFCE7`, text `#16A34A`.
- **Status "Dalam Perjalanan" (In Transit):** Background `#EEF2FF`, text `#4338CA`.
- **Status "Tertahan / Pending COD":** Background `#FEF3C7`, text `#D97706`.
- **Status "Gagal / Retur" (Failed/Return):** Background `#FEE2E2`, text `#DC2626`.
- **Courier Badges:** Neutral gray container (`#F1F5F9`), text `#334155`, displaying fictional courier codes (*Kurir A*, *Kurir B*, *Kurir C*).

### Lists & Tables
- **Header:** Background `#F8FAFC`, bottom border 1px `#E2E8F0`, text uppercase `#64748B`, font-size 11px, font-weight 600.
- **Row:** Height 48px to 56px, horizontal borders `#E2E8F0`, hover background `#F8FAFC`. Active selected row background `#EEF2FF` with 1px primary accent indicator.

### Input Fields & Selects
- Height 40px, background `#FFFFFF`, border 1px `#CBD5E1`, text `#0F172A`, placeholder `#94A3B8`, border-radius 8px.
- Focus state: Border `#4338CA`, box-shadow `0 0 0 3px rgba(67, 56, 202, 0.15)`.

### Checkboxes & Radio Buttons
- 18px x 18px, border 1px `#CBD5E1`, radius 4px (checkbox) / 50% (radio).
- Checked: Background `#4338CA`, border `#4338CA`, white icon indicator.

### Cards
- Surface `#FFFFFF`, border 1px `#E2E8F0`, radius 8px, interior padding 20px (`space-xl`).

### Domain Specific: Tracking Timeline & COD Reconciliation Cards
- **Timeline Step:** Vertical connecting line 2px `#E2E8F0`, milestone node 10px `#0D9488` (active) or `#CBD5E1` (past/pending), accompanied by resi timestamps in WIB/WITA.
- **COD Summary Card:** Dual-accent metric header showing total gross collection, platform fee deduction, and net disbursement balance highlighted in bold `#0F172A` with `#16A34A` indicator chips.