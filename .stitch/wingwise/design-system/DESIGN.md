---
name: Executive Precision
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#464555'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#575e70'
  on-secondary: '#ffffff'
  secondary-container: '#d9dff5'
  on-secondary-container: '#5c6274'
  tertiary: '#005338'
  on-tertiary: '#ffffff'
  tertiary-container: '#006e4b'
  on-tertiary-container: '#67f4b7'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#dce2f7'
  secondary-fixed-dim: '#c0c6db'
  on-secondary-fixed: '#141b2b'
  on-secondary-fixed-variant: '#404758'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.02em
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
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0.02em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: '0'
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: '0'
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  container-margin: 32px
  gutter: 24px
---

## Brand & Style
The design system is anchored in **Minimalism** and **Corporate Modernism**, specifically tailored for high-stakes administrative clarity. The target audience comprises HR professionals and corporate employees who require a tool that feels more like a high-end productivity suite than a legacy ERP system. 

The aesthetic is "Apple-esque"—prioritizing legibility, generous whitespace, and functional grouping. By avoiding heavy shadows and gradients, the UI achieves a "light-as-air" feel that reduces cognitive load during complex scheduling tasks. The emotional response should be one of calm, professional reliability and effortless efficiency.

## Colors
The palette is restricted and intentional to maintain an agency-quality finish. 
- **Primary (#4F46E5):** A refined Indigo used exclusively for primary actions, active states, and critical focus indicators.
- **Surface (#F9FAFB):** Used for large container backgrounds to differentiate from the pure white (`#FFFFFF`) page background.
- **Text (#111827):** Deep Charcoal ensures high contrast and readability for all body and heading content.
- **Semantic Colors:** Soft Emerald (#10B981) is reserved for "Approved" or "Present" statuses, while Muted Rose (#F43F5E) marks "Rejected" or "Absent" states. 
- **Borders (#E5E7EB):** Used for subtle structural definition without adding visual weight.

## Typography
Inter is used for its exceptional legibility and neutral, systematic tone. 
- **Headings:** Utilize a tighter letter spacing for large displays to maintain a cohesive look, while smaller labels use increased letter spacing (`0.05em`) and uppercase styling for clear categorisation.
- **Hierarchy:** Dramatic contrast between `display-lg` for dashboard overviews and `body-md` for data tables.
- **Scale:** On mobile devices, heading sizes transition to a smaller scale (`headline-lg-mobile`) to prevent awkward text wrapping in tight management views.

## Layout & Spacing
This design system utilizes a **Fixed Grid** approach for desktop (1280px max-width) and a **Fluid Grid** for mobile. 
- **Rhythm:** A strict 4px/8px base-unit system ensures vertical alignment across disparate components like attendance logs and leave request forms.
- **Desktop:** 12-column grid with 24px gutters. Content is housed in "cards" that typically span 4, 6, or 12 columns.
- **Mobile:** Single column flow with 16px side margins.
- **Whitespace:** Emphasize "Generous Padding" (24px - 32px) inside containers to elevate the "Apple-esque" aesthetic.

## Elevation & Depth
Depth is achieved through **Tonal Layering** and **Subtle Shadows** rather than traditional elevation.
- **Layer 0 (Background):** Pure White (#FFFFFF).
- **Layer 1 (Containers):** Very Light Grey (#F9FAFB) with a 1px border (#E5E7EB).
- **Layer 2 (Active Cards):** White background with a "Micro-Shadow".
- **Shadow Profile:** Use a two-layered shadow for interactive elements:
  1. `0px 1px 2px rgba(0, 0, 0, 0.05)` (Sharp definition)
  2. `0px 4px 6px -1px rgba(0, 0, 0, 0.02)` (Soft spread)
- **Interactive States:** On hover, cards should not lift significantly; instead, the border color should shift to a slightly darker grey or the primary indigo.

## Shapes
A "Rounded" profile is applied across the system to soften the corporate nature of the data.
- **Standard Radius:** 0.5rem (8px) for buttons, input fields, and small components.
- **Container Radius:** 0.75rem (12px) for cards and modals to create a distinct framing effect.
- **Consistency:** Every interactive element must share these radii to maintain a "bespoke" appearance.

## Components
- **Buttons:** Primary buttons use the Indigo background with white text. Ghost buttons use a 1px border (#E5E7EB) and Charcoal text. No heavy gradients; use a simple 5% opacity dark overlay on hover.
- **Cards:** White fill, 12px corner radius, and the dual-layered micro-shadow. Header areas within cards should be separated by a thin 1px horizontal rule.
- **Status Chips:** Use a low-saturation background of the semantic color (e.g., 10% Emerald) with high-saturation text for the label. Radii should be 100px (pill) to distinguish them from buttons.
- **Input Fields:** 8px radius, #F9FAFB background, and a 1px #E5E7EB border. On focus, the border transitions to Primary Indigo with a soft 2px outer glow.
- **Lists/Tables:** Zero-border tables with 1px horizontal dividers. Row hover states use #F9FAFB to subtly highlight the active selection.
- **Attendance Calendar:** A custom grid component using the primary indigo for "Current Day" and soft emerald dots for "Clocked In" status indicators.