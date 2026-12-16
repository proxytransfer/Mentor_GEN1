# REV 1.2 — Context-aware meal engine

## Preserved
- Existing assessment answers and keys.
- Existing participant state, meal plans, weekly history, and Supabase schema.
- Mentor approval workflow and food exclusion rules.

## Added
- Context hydration from the saved food assessment, body profile, meal-plan settings, current recorded weight, and measured food logs.
- Automatic meal-count and schedule resolution from already stored answers.
- Energy/protein fallback estimates using stored weight and goal when a complete clinical calculation is unavailable. Such estimates are explicitly marked and cannot be mentor-approved until reviewed.
- Measured baseline derivation from at least three complete food-log days with positive values or explicit evidence markers; zero-default form fields are not mistaken for measured zero. Explicit gram quantities in the assessment are accepted only when units are present.
- Unknown sugar/refined-carbohydrate baselines remain unknown instead of being converted into zero-gram targets.
- Baseline fields are optional; no repeat questionnaire is required to generate a draft.
- Allergy exclusions are applied during generation; mentor confirmation remains required before approval when allergies/intolerances were declared.

## Changed
- The generator no longer blocks on missing sugar/refined/protein baseline grams.
- Missing measured protein baseline uses the calculated target directly rather than fabricating a starting intake.
- Missing meal times use deterministic defaults based on the already saved meal count.
- Week 3+ fat-ratio behavior defaults to the existing protein-ratio method when no selection was saved.
- Unreviewed fasting is not silently added to a plan.

## Validation
- Inline JavaScript syntax compilation.
- Regression script: `node scripts/test-context-aware-meal-engine.mjs`.
- Isolated fixtures cover saved profile reuse, meal count/time reuse, measured log averages, non-fabricated unknown baselines, protein progression fallback, and mentor-review gate.

## Limitations
- A draft still requires a saved assessment and at least one usable weight value. If neither exists, the engine does not fabricate a body profile.
- This revision does not create a clinical diagnosis or replace professional review.
