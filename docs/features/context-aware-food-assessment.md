# Context-aware food assessment and menu readiness

## REV corrective scope

- Preserve all previously saved assessment answers.
- Display only unanswered initial-assessment fields by default.
- Provide an explicit review control to reopen and edit all saved answers.
- Merge visible edits into the existing assessment object instead of replacing hidden answers with empty strings.
- Keep daily check-ins separate: their questions refer to the current day, not to the initial habitual-consumption assessment.
- Prevent a blank baseline field from being silently converted into a measured zero.

## Data flow

The initial assessment remains stored in `program_assessments` and mirrored into the participant state after load. The baseline remains in `program_state.data.baseline`; it is not inferred from free-text questionnaire answers because that would fabricate gram quantities.

The weekly generator still requires a saved assessment, measured baseline values for added sugar and refined carbohydrates, a baseline protein value, an energy target, and a professional protein target. The correction makes the distinction explicit: completed context is reused; genuinely missing quantitative values must be entered or calculated from valid inputs.

## Preserved

- Existing assessment keys and values, including legacy keys.
- Daily check-in history.
- REV 0.5–1.1 nutrition calculations, menu optimizer, execution feedback and mentor approval gates.
- Supabase schema and JSONB persistence model.

## Validation status

- Inline application script compilation: verified after the code change.
- Full Node validation script: updated; execution in the repository runtime remains to be run.
- Browser/mobile rendering and end-to-end Supabase sync: not yet verified.
