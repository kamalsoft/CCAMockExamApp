# Certrun

Certrun helps you prepare for certification exams. It has practice questions, timed mock exams, walkthrough guides, hands-on labs, and a progress view that shows how ready you are.

The app runs entirely in your browser. There is no server and no account, and your progress stays on your device.

## Features

- **Five paths:** Claude Associate, Claude Developer, Claude Certified Architect, Claude Forward Deployed Engineer and Claude Sales. Each path has its own content and progress.
- **Domain drill:** practise questions from chosen domains, with optional hints and explanations.
- **Mock exam:** a timed practice exam built to the path's domain weights.
- **Walkthroughs and labs:** study guides for each domain, with a checklist for each lab.
- **Progress:** attempts, accuracy by domain, weak concepts, and readiness.
- **Question bank:** browse every reviewed question, with its version and publish date.
- **Settings:** the layout, the colours, the question bank refresh schedule, and the path.
- **Works offline** once the app has loaded, and can be installed on a phone or computer.

## Documentation

- [How to use Certrun](docs/how-to-use.md)
- [Frequently asked questions](docs/faq.md)
- [Required documents and sources](docs/required-documents.md)
- [Multi-role tracks design](docs/design/multi-role-tracks.md)
- [Changelog](CHANGELOG.md)

The same guidance is also in the app, under **Help**.

## Getting started

You need Node.js 22.18 or later.

```bash
npm install
npm run dev        # start the app at http://localhost:5173
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server. |
| `npm run build` | Type-checks and builds the app into `dist/`. |
| `npm run preview` | Serves the built app locally. |
| `npm test` | Runs the unit tests. |
| `npm run e2e` | Runs the end-to-end browser tests (installs Chromium once with `npx playwright install chromium`). |
| `npm run lint` | Lints the code. |
| `npm run typecheck` | Type-checks the code. |
| `npm run validate` | Checks every live path's content against the schema. |

## Project structure

```text
content/
  tracks.json              the five paths and whether each is live or coming soon
  schedule.json            the question bank refresh schedule
  architect/               one folder per live path:
  associate/                 domains.json, bank/questions.json, walkthroughs/, labs/
  ...
src/
  App.tsx                  sign-in, path choice and routing
  pages/                   each screen (drill, exam, progress, settings, help and so on)
  layouts/                 the ten layouts a learner can choose in Settings
  lib/                     scoring, readiness, progress storage, themes and layouts
scripts/                   content build, validation and the scheduled refresh
tests/                     unit tests (Vitest) and browser tests (Playwright)
```

## Adding content for a path

1. Set the path's status in `content/tracks.json` to `live`.
2. Create `content/<path>/` with `domains.json`, `bank/questions.json`, `walkthroughs/<id>.md` and `labs/<domain>/README.md`.
3. Give each question an explanation for the correct answer and for every wrong option, and a source with the date checked.
4. Run `npm run validate` and `npm test`.

Only questions marked `review_status: "reviewed"` appear in the app. See [Required documents and sources](docs/required-documents.md) before publishing content.

## Privacy

Certrun does not send learner data anywhere. Profiles, progress, theme and layout choices are stored in the browser's local storage on the device. The labs need no API key.

## Licence

Not yet decided. Ask the repository owner before reusing this code or content.
