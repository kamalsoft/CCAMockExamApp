# Design: role tracks for the Claude Partner Academy

| | |
| --- | --- |
| **Created** | 2026-11-30 |
| **Status** | Milestones 13 and 14 done (2026-11-30): track model, per-track content and progress, local sign-in, common home page. Milestones 15 to 18 wait for their blueprints. See [CHANGELOG.md](../../CHANGELOG.md). |
| **Related** | [PLAN.md](../../PLAN.md) · [content/blueprint.md](../../content/blueprint.md) · [BACKLOG.md](../../BACKLOG.md) |

## 1. Goal

Let a learner prepare for and test themselves on any of the five Claude Partner Academy role paths, not only the Architect path the app covers today. Each role has its own skill categories, its own question bank, and its own mock exam, and progress is kept separately per role.

The role paths from the catalog text you pasted. The status column reflects what could be confirmed:

| Track id | Role | Summary (from the catalog text) | Status |
| --- | --- | --- | --- |
| `architect` | Claude Architect | Qualify a customer opportunity, design the Claude architecture, and explain your choices. | **Exists today** as the Claude Certified Architect – Foundations exam (CCAR-F). A Professional level is also listed. |
| `developer` | Claude Developer | Build, evaluate, and ship agents on Claude. | Exam listed (Claude Certified Developer – Foundations). Not yet in the repo. |
| `associate` | Claude Associate | Redesign your own work with Claude and show others how. | Exam listed (Claude Certified Associate – Foundations). Not yet in the repo. |
| `fde` | Claude Forward Deployed Engineer | Take a customer from first use case to a working pilot, on site. | **Not confirmed.** A search of the Partner Academy and third-party guides found no exam for this role. |
| `sales` | Claude Sales | Pitch Claude, prove its value with a pilot, and grow the account. | **Not confirmed.** A search found no exam for this role. |

Sources for the status column: the Partner Academy certification pages and third-party guides found by search, [Partner Academy homepage](https://anthropic-partners.skilljar.com/), [Claude Certified Associate – Foundations](https://anthropic-partners.skilljar.com/claude-certified-associate-foundations-certification), [Four role-based certifications (Anthropic blog)](https://www.claude.com/blog/four-role-based-claude-certifications). The third-party sources disagree with the pasted list on the number of roles, so treat this table as provisional until the owner confirms it.

## 2. What is known and what is not

- **Known:** the Architect blueprint (five domains with weights, task statements, and sources) in `content/blueprint.md` and `content/domains.json`. The Partner Academy certifications for Associate and Developer are listed, and an Architect – Professional level is listed as well.
- **Not known:** the skill categories, weights, and exam facts (item count, time limit, passing score) for Associate, Developer, and the Professional level. For Forward Deployed Engineer and Sales, nothing confirms that an exam exists. The catalog page itself returns HTTP 403 to automated fetches, so this design does not invent any of these.
- **Scope consequence:** Forward Deployed Engineer and Sales are kept in the table only because they were in the text you pasted. Do not build them until the owner confirms they are real exam tracks.
- **Rule:** no track gets a mock exam or a readiness score until its blueprint is written from its official guide, with sources and the date checked, the same way the Architect blueprint was. Until then a track shows as "Coming soon" on the home page, and its drills are not offered.

## 3. Concepts

- **Track:** one role path. It owns a set of categories, a question bank, walkthroughs, labs, and a mock exam blueprint.
- **Category:** a skill area inside a track. For Architect these are the five domains. Each track names its own, so no category is shared across tracks by id.
- **Skill check:** a short drill on one category, with a per-category score. Readiness is shown per category, not only overall.

## 4. Data model changes

Each change is additive and optional for existing data.

| Entity | Change |
| --- | --- |
| **Track** (new) | `id`, `name`, `summary`, `status` (`coming-soon` or `live`), `blueprintSource`, `blueprintCheckedAt` |
| **Domain** → **Category** | Add `trackId`. Keep the field name `domain` in the code for now to limit churn; rename later only if needed. Domain ids must be unique across tracks (for example `architect-d1`), so the current ids are migrated with a prefix. |
| **Question** | Add `track` (required for new questions, backfilled as `architect` for the existing 150). Question ids keep the `<category>-<nnn>` shape, which stays unique because the category id is unique. |
| **Attempt** | Add `trackId`. A mock exam and a drill belong to one track. |
| **Progress** | Keyed by track: attempts, per-category accuracy, lab flags, last-seen times. |

Storage: progress moves from `cca-progress-v1` to a per-track structure behind the same repository interface. The migration reads the old key once, writes it under `architect`, and leaves the old key in place for one release so a failed migration loses nothing.

## 5. Content layout

```text
/content
  tracks.json                       # the five tracks, status, blueprint source
  architect/                        # existing blueprint, domains, walkthroughs, labs
  developer/blueprint.md, domains.json, bank/questions.json, walkthroughs/, labs/
  associate/...                     # same shape
  fde/...
  sales/...
```

The existing top-level Architect files move into `content/architect/` in the first milestone, with no change to their text. Build-time Zod validation checks each track's bank against that track's domains, the same way it does today.

Rules that carry over unchanged: only `review_status: "reviewed"` questions are published, `published_at` never changes once set, every option has an explanation, and every documented claim has a source and a date checked.

## 6. Features

- **Home:** a track picker. Each card shows its name, its one-line summary, and its status. Coming-soon tracks are shown but not clickable.
- **Drill, mock exam, walkthrough, lab, progress:** all scoped to the selected track. The top bar shows the track name so the learner always knows which bank they are in.
- **Per-category readiness:** each category shows its own accuracy and a "ready" or "keep practising" label, using the same thresholds as the Architect readiness indicator (`src/lib/readiness.ts`). Thresholds are not changed per track without a reason written in the blueprint.
- **Mock exam per track:** item count and category weights come from that track's blueprint. The current largest-remainder rounding in `src/lib/exam.ts` is reused.
- **Labs per track:** the lab runner is reused. Tracks without a code-based exercise (for example Sales) use a written scenario exercise with a self-check list instead of a terminal lab. This is an open decision, see section 8.

## 7. Milestones (proposed)

| # | Milestone | Done when |
| --- | --- | --- |
| 13 | Track model and migration | Architect works exactly as before under `architect`. Old progress is migrated. Existing tests pass unchanged, except for paths that moved. |
| 14 | Track picker and coming-soon state | Home lists five tracks. Only Architect is live. Coming-soon tracks cannot start a drill or exam. |
| 15 | Developer track | Blueprint written from the official guide, reviewed bank, walkthroughs, labs, mock exam, per-category readiness. |
| 16 | Associate track | Same bar as Milestone 15. |
| 17 | Architect – Professional level | Blueprint from the official guide, then the same bar. Only if the owner confirms the level. |
| 18 | Forward Deployed Engineer and Sales tracks | Only if the owner confirms the exams exist. Same bar; Sales would use written scenario exercises (see section 8). |

Each track is its own milestone with its own acceptance criteria and its own owner sign-off. A track ships only when its blueprint, bank, and validation pass, so partial tracks are never shown as live.

## 8. Open decisions for the owner

1. **Which tracks are real.** Search found Associate, Developer and Architect (with a Professional level), not Forward Deployed Engineer or Sales. Confirm the list before any of the unconfirmed tracks is built.
2. **Source of the blueprints.** The catalog page returns 403 to automated fetches. Please provide the official exam guide for each confirmed exam (Associate, Developer, Architect Professional). Nothing for those is written until then.
3. **Scope of the first step.** Milestones 13 and 14 change structure only and touch no question text. Confirm that these two can land before any new track content.
4. **Assessment format for non-technical roles.** If Sales or Forward Deployed Engineer are confirmed, multiple-choice scenario questions may not measure a pitch or an on-site pilot well. Decide then whether they use the same format or a written-response self-check.
5. **Skill-check thresholds.** Confirm whether per-category readiness uses the same thresholds as the Architect track.

## 9. Standing constraints

- No acronyms in learner-facing text. Use the full name the first time and in every track (for example "Claude Forward Deployed Engineer" in full, not "FDE").
- Content is written, reviewed, and signed off before it is shown. Nothing generated at runtime.
- No learner data leaves the browser.
