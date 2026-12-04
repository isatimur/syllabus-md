# Course file

A course is Markdown with YAML front matter (`.md`), plain YAML (`.yaml`) or JSON (`.json`). The JSON Schema is in [../schema.json](../schema.json). Any unknown field is an error.

## Fields

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `title` | yes | 120 characters | The course name. |
| `instructor` | yes | | `name` (required), `role`, `email`, `office`, `hours`. |
| `schedule` | yes | 1 to 20 weeks | The weeks. See below. |
| `grading` | yes | 1 to 8 parts | `name`, `weight`, optional `detail`. The weights must add up to 100. |
| `code`, `term`, `institution` | no | 24, 40, 80 | Shown above and below the title. |
| `meets`, `credits`, `prerequisites` | no | 120, 40, 160 | Facts for the sidebar. |
| `description` | no | 900 | What the course is about. Blank line starts a paragraph. |
| `outcomes` | no | 6 items, 160 each | What a student can do at the end. |
| `materials` | no | 5 items, 100 each | Books, tools, software. |
| `policies` | no | 8 items | `title` (40) and `text` (600). |
| `dates` | no | 8 items | Extra key dates: `date` and `label`, such as a final exam. |
| `start` | no | | The first day of week 1, as `YYYY-MM-DD`. Weeks get dates from it. |
| `theme` | no | | `press`, `grid`, `friendly`, `terminal` or `conservatory`. Default `press`. |
| `paper` | no | | `a4` or `letter`. Default `a4`. |
| `glance` | no | | `true` adds a one-page summary before the syllabus. |
| `lang` | no | | A language tag. Default `en`. `ar`, `he`, `fa` and `ur` read right to left. |
| `labels` | no | | Override the fixed words, such as `week` or `due`. Built in: en, ar, es, fr, de. |

## Schedule entries

Each entry is one week.

| Field | What it holds |
| --- | --- |
| `topic` | Required. Up to 120 characters. |
| `readings` | A list, up to 4 items. Use `[A, B]` or `- ` lines. Quote an item that holds a comma. |
| `due` | A list, up to 4 items. Each is text, or `{item: Problem set 1, date: 2027-09-24, key: true}`. |
| `date` | The first day of the week. Default: `start` plus seven days for each week. |
| `week` | The week number. Default: the place in the list. |
| `break` | `true` for a week without class. The topic spans the row. |

Only dated due items go to the calendar file. `key: true` puts an item in the key-dates sidebar. If no item is marked, every dated item shows, up to six.

## Text rules

- `**bold**`, `*italic*`, `` `code` `` and `[text](https://example.com)` work in descriptions, topics, readings and policies. Only http, https and mailto links work.
- All text is escaped. HTML you type shows as text; it never runs.
- Quote any value that holds a colon followed by a space, or starts with a bracket or a quote.
- Under the front matter, text before the first `##` heading becomes the description when the front matter has none. Each `## Heading` and its text becomes a policy.

## Dates

Write every date as `YYYY-MM-DD`. The engine checks that it is a real day.

## Example

The repository has five full examples in `examples/` (github.com/isatimur/syllabus-md).
