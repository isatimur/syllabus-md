# syllabus-md

[![CI](https://github.com/isatimur/syllabus-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/syllabus-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/syllabus-md)](https://github.com/isatimur/syllabus-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-16332d)](https://isatimur.github.io/syllabus-md/)

Write a course outline in Markdown and get a syllabus students actually read.

![A statistics syllabus in the press theme: a serif title, outcomes, a grading bar and key dates](site/shots/intro-statistics-cover.jpg)

syllabus-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/syllabus-md/

## What it does

- Reads one Markdown file with YAML front matter: course, instructor, office hours, outcomes, weekly schedule, grading weights and policies.
- Renders a print-ready syllabus on A4 or US Letter: a cover page, a week-by-week table, a grading bar, a key-dates sidebar and the policies. An optional one-page "at a glance" summary comes first.
- Checks that the grading weights add up to 100, and that every date is real.
- Exports every due date to a calendar file (`ics`).
- Ships five themes, each with its own type and layout. Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/syllabus-md
/plugin install syllabus-md@syllabus-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/syllabus-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/syllabus-md render course.md --out syllabus.html
```

## Ask your agent

> Make a syllabus for my Autumn statistics course. It meets Monday and Wednesday at ten. Here are my notes.

The skill will:

1. Ask for the details it does not have yet.
2. Write `course.md` next to your notes.
3. Validate it and fix every problem it finds.
4. Show your course in three themes, so you can pick one.
5. Render the syllabus and write the calendar file.

The skill never invents dates, readings or policies.

## A course file

```markdown
---
title: Introduction to Statistics
code: STAT 101
start: 2027-09-06
instructor:
  name: Dr Mara Okafor
  hours: Tuesday and Thursday, 14:00 to 15:30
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

All fields are in [skills/syllabus-md/references/schema.md](skills/syllabus-md/references/schema.md) and [schema/syllabus-md.schema.json](schema/syllabus-md.schema.json). Five full, invented examples are in [examples/](examples/).

## Themes

| | |
| --- | --- |
| ![Press theme](site/shots/intro-statistics-cover.jpg) **press**: university press, Caslon and oxblood | ![Grid theme](site/shots/ceramics-studio-cover.jpg) **grid**: design-school grid, loud and exact |
| ![Friendly theme, right to left](site/shots/arabic-for-beginners-cover.jpg) **friendly**: community college, rounded, any script | ![Terminal theme](site/shots/python-bootcamp-cover.jpg) **terminal**: bootcamp, a dark terminal window |
| ![Conservatory theme](site/shots/choir-and-theory-cover.jpg) **conservatory**: arts school, italic and gold | |

More in [skills/syllabus-md/references/themes.md](skills/syllabus-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/syllabus-md.mjs <command>`. Without a clone, use `npx github:isatimur/syllabus-md <command>`.

```text
syllabus-md validate <course.md>
syllabus-md render   <course.md> [--theme press|grid|friendly|terminal|conservatory] [--paper a4|letter] [--glance] [--out syllabus.html]
syllabus-md preview  <course.md> [--themes a,b,c] [--out previews.html]
syllabus-md ics      <course.md> [--out due-dates.ics]
syllabus-md pdf      <syllabus.html> [--out syllabus.pdf]    # only when Playwright is installed
syllabus-md themes
```

## Develop

```bash
npm test             # engine, YAML, calendar, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints with one PDF page for each sheet (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
