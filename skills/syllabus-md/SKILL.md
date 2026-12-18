---
name: syllabus-md
description: Turn a course outline into a print-ready syllabus, as one HTML file the user prints or saves as PDF. It has a week-by-week schedule table, a grading bar that must add up to 100, a key-dates sidebar and an optional one-page summary, and it can export due dates to a calendar file. Use when the user wants a syllabus, a course outline, a course handout or a due-date calendar for a class, workshop or bootcamp.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/syllabus-md/
  repository: https://github.com/isatimur/syllabus-md
---

# syllabus-md

Turn the teacher's course outline into a syllabus students read. The input is one Markdown file with YAML front matter. The output is one HTML file: a cover page, a week-by-week table, the policies, and optionally a one-page summary. A second command writes the due dates to a calendar file.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/syllabus-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/syllabus-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/syllabus-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/syllabus-md.mjs`.

## Rules

- **Never invent facts.** Use only the dates, names, readings, weights and policies the teacher gives. Ask for what is missing.
- **Keep the teacher's words.** Fix spelling and tidy lists. Do not add claims or policies.
- **Keep the teacher's files.** Do not overwrite or delete their notes.
- **Grading must add up to 100.** If the teacher's weights do not, show the sum and ask which part to change.
- Write the syllabus in the teacher's language. Set `lang` so Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet: course title and code, term, instructor and office hours, when the course meets, what it is about, learning outcomes, the weeks (topic, readings, what is due and when), grading parts with weights, and policies. Ask for the date of the first Monday (`start`) so the weeks get dates.

If the teacher says "no questions", use the defaults: theme `press`, paper `a4`, no summary page. Say which defaults you took.

### 2. Write the course file

Write `course.md` next to the teacher's notes. Every field is in [references/schema.md](references/schema.md).

```markdown
---
title: Introduction to Statistics
code: STAT 101
term: Autumn 2027
start: 2027-09-06
instructor:
  name: Dr Mara Okafor
  email: mokafor@example.edu
  hours: Tuesday and Thursday, 14:00 to 15:30
description: |
  Statistics is the craft of learning from data without fooling yourself.
schedule:
  - topic: Data, variables and good questions
    readings: [Course notes ch. 1]
  - topic: Pictures of data
    due: [{item: Problem set 1, date: 2027-09-24}]
grading:
  - {name: Problem sets, weight: 60}
  - {name: Final exam, weight: 40}
---

## Late work
A problem set loses 10 percent for each day it is late.
```

Quote any text that holds a colon followed by a space. Put each `## Heading` and its text under the front matter to add a policy.

### 3. Validate

```bash
node "ENGINE" validate course.md
```

Fix every error and run it again. Errors name the line or the field. Read the warnings too: a due item without a date stays out of the calendar file.

### 4. Show the themes

Skip this step when the teacher named a theme. Otherwise render the cover and the first schedule page in three themes side by side, and ask the teacher to pick. The five themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview course.md --themes press,grid,friendly --out course-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render course.md --theme press --paper a4 --out syllabus.html
```

Add `--glance` for a one-page "at a glance" summary before the syllabus. Open `syllabus.html`. To print: margins "None", "Background graphics" on, scale 100%. `node "ENGINE" pdf syllabus.html --out syllabus.pdf` writes a PDF when Playwright is installed; if it is not, tell the teacher to print from the browser.

### 6. Export the due dates

```bash
node "ENGINE" ics course.md --out due-dates.ics
```

The teacher can import the file into any calendar app. Each dated due item and each extra key date becomes an all-day event.

## Report back

Tell the teacher the output paths, the theme, the paper and any warnings. Keep it short.

## Troubleshooting

- **"weights add up to 97".** Change a weight so the sum is 100.
- **A YAML error with a line number.** Check the indent (spaces only) and quote text that holds ": ".
- **Cover text looks small.** The description or lists are long. The cover shrinks to fit. Cut the text.
- **Fonts look plain offline.** Themes load Google Fonts. `--no-webfonts` skips the link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past syllabus-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/syllabus-md.

- `rubric-md`, when the assignments need rubrics: `/plugin install rubric-md@artifacts`
- `calendar-md`, when the term needs a printed calendar: `/plugin install calendar-md@artifacts`
- `cheatsheet-md`, when students need a reference sheet: `/plugin install cheatsheet-md@artifacts`
