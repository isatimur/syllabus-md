# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-04

First release.

### Added

- Agent skill `syllabus-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a Markdown course file, validates it, shows theme previews, renders the syllabus and exports the due dates.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `ics`, `pdf` and `themes`.
- Course files in Markdown with YAML front matter, plain YAML or JSON, read by a built-in YAML reader that names the line of every mistake.
- A multi-page, print-ready syllabus for A4 and US Letter: a cover page, a week-by-week table that repeats its header on each page, a grading bar, a key-dates sidebar and course policies. An optional one-page at-a-glance summary.
- Validation that grading weights add up to 100 and that every date is a real day.
- Calendar export: one all-day event for each dated due item, as an `.ics` file.
- Five themes: `press`, `grid`, `friendly`, `terminal` and `conservatory`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. Labels and dates follow the course language (English, Arabic, Spanish, French and German built in).
- All user text is escaped. Only http, https and mailto links work.
- Website on GitHub Pages, built from real engine output.
