# REV 2.2 — PãoFit Brand Identity Integration

## Scope
Integrate the PãoFit Performance identity into the existing single-page application without changing participant data, Supabase synchronization, nutrition logic, training logic, or navigation behavior.

## Added
- `assets/pao-fit-performance-horizontal.svg`: responsive horizontal brand lockup for the application header and footer.
- `assets/pao-fit-performance-vertical.svg`: vertical lockup for future splash, onboarding, and brand materials.
- `assets/pf-app-icon.svg`: PF application icon in the supplied charcoal / silver / neon-lime palette.
- `manifest.webmanifest`: PãoFit app name, standalone display metadata, theme colors, and SVG icon.
- SVG favicon and web app manifest references in the HTML head.
- Header and footer now display the brand asset instead of plain text.
- Accessible hidden text labels retain the semantic PãoFit / Performance heading for assistive technology and document structure.

## Preserved
- REV 2.1 theme engine and per-user theme preference.
- Existing light theme and Performance Dark palette.
- All participant records, local caches, Supabase schema and sync logic.
- Existing application tabs, meal plans, workouts, and evolution data.

## Visual specification
- Neon lime: `#D7FF00`
- Charcoal: `#080A0A`
- Metallic silver: `#C8CCCE` / `#F4F5F3`
- Header remains dark in both app themes to maintain logo contrast.

## Validation
- Confirmed all four brand/manifest files are present on the feature branch.
- Compiled the inline application JavaScript with `new Function()`: passed.
- Static checks confirmed header logo, footer logo, favicon, manifest, and safe-area styling.
- Real-device visual QA and install-to-home-screen validation remain pending.

## Asset fidelity note
The supplied reference was a brand-guideline board embedded in a screenshot, not an original vector source file. These SVGs are a clean vector reconstruction of the PF monogram and wordmark based on that reference, not a claim of pixel-identical tracing of a source master logo. Replace with the original designer-exported SVG if it becomes available.
