# Nursing Care Plan

A small web app for clinical practice: you enter the findings you collect during a patient
assessment, and it returns the nursing diagnoses those findings support, ranked by priority,
with a full care plan for each one.

Open it on a phone, no login, no account, nothing to install. It runs entirely in the browser,
so it also works with no internet once the page has loaded.

## Practice only

This is a student practice and teaching tool. Enter fictional cases, never a real patient's details.
There is no name field: the only identifier is a case ID the student invents. Draft saving is off by
default, so nothing is written to the phone unless the student ticks "Save my draft on this phone".
The reset button clears the form and wipes anything that was stored. The diagnoses and plans it
suggests are drafts to check with an instructor, not instructions for patient care.

## What it does

1. **Assessment form** — case ID, age and sex, chief complaint, bowel and abdominal findings
   (diarrhoea, constipation, last bowel movement, stool character, vomiting, appetite, weight,
   bleeding, bowel sounds, tenderness), vital signs, hydration and skin findings, mobility,
   sleep, anxiety and learning needs.
2. **Rules engine** — each diagnosis is a rule with a test. It fires only when the findings
   support it, and it lists the exact findings that made it fire, so nothing appears without a
   reason you can point to.
3. **Care plan** — for every diagnosis: NANDA-I label and code, problem / related to / as
   evidenced by (or risk factors), a goal, measurable expected outcomes, interventions with a
   rationale for each, and an evaluation line. Diagnoses are ranked by priority: airway,
   breathing, circulation and fluid first, then active problems, then comfort and teaching.
4. **Output** — print or save as PDF from the phone's share sheet, copy as text, or download a
   .txt file.

The form is English with the Arabic under each label. The clinical output is English.

## Files

| File | What is in it |
| --- | --- |
| `index.html` | the form and the page structure |
| `styles.css` | screen styling and the A4 print stylesheet |
| `engine.js` | reads the form, works out derived values, runs the rules, sorts by priority, builds the text export |
| `rules-gi.js` | gastrointestinal, fluid, nutrition, pain, skin and bleeding rules |
| `rules-general.js` | breathing, mobility, sleep, anxiety, teaching, falls and glucose rules |
| `app.js` | the screen: read the form, draw the plan, print, copy, save a draft |

No build step, no dependencies, no framework. Open `index.html` directly and it works.

## Adding a diagnosis

Add one object to `rules-gi.js` or `rules-general.js`:

```js
NCP.rule({
  id: 'my-rule',
  code: '00000',              // NANDA-I code, or '' if you use the label only
  label: 'Diagnosis Label',
  type: 'Actual',             // 'Actual' | 'Risk' | 'Health promotion'
  tier: 2,                    // 1 = ABC/fluid, 2 = active problem, 3 = comfort and teaching
  weight: 50,                 // tie-breaker inside the tier
  test: function (f, c) { return f.someField === 'yes'; },
  evidence: function (f, c) { return ['the finding that fired it']; },
  pes: function (f, c) {
    return { problem: '...', related: '...', evidenced: ['...'] };
  },
  goal: '...',
  outcomes: ['...', '...'],
  interventions: [{ a: 'what the nurse does', r: 'why' }],
  evaluation: '...'
});
```

`f` holds the raw form values, `c` holds the derived ones (`c.pain`, `c.bmi`, `c.giLoss`,
`c.dehydrationSigns`, `c.giBleeding`, `c.immobile`, `c.meds`, `c.needs`).

## Before you hand a plan in

The plan is a draft built from what you entered. Read every diagnosis against the case, change what
does not fit, and check the numbers you used. The app shows its reasoning so you can.

Diagnosis labels and codes follow NANDA-I. Assessment technique, values and interventions follow
standard adult medical-surgical nursing practice.
