# Required documents and sources

Certrun is only as accurate as the documents behind it. This page lists what each part of the content depends on, and what must exist before a path goes live.

## Documents for each path

| Path | Document needed | Status |
| --- | --- | --- |
| Claude Certified Architect | Claude Certified Architect – Foundations Exam Guide, version 1.0 (effective July 2026) | Used for the blueprint. Linked from the Partner Academy certification page. |
| Claude Associate | The official exam guide and the learning path page | Mock content only. Waiting for the research. |
| Claude Developer | The official exam guide | Mock content only. |
| Claude Forward Deployed Engineer | The official exam guide | Mock content only. Not confirmed as an exam. |
| Claude Sales | The official exam guide | Mock content only. Not confirmed as an exam. |

A path must not go live until its official exam guide is recorded in its `blueprint.md`, with the date it was checked.

## Source notes for each question

Each question must have:
- a `sources` entry with the document or web page and the date the claim was checked,
- a `reviewed_by` name and a `reviewed_at` date, and
- a `published_at` date.

The app shows a question only when it is marked `reviewed`. Placeholder questions are marked reviewed only so the layouts can be tested. Their `reviewed_by` says "MOCK placeholder (not reviewed)". Replace them before any learner relies on the path.

## Documentation the app depends on

- `content/<path>/blueprint.md`: the domains, weights and sources for the path.
- `content/<path>/walkthroughs/*.md`: each claim about a product feature names the document it came from and the date checked.
- `content/schedule.json`: the refresh schedule for the question bank.

## Privacy

Certrun keeps learner data on the device. Before any feature sends data elsewhere, a privacy note must be added here and in the in-app Help page.

## Review sign-off

Before a path goes live, the owner signs off:
- the blueprint and its sources,
- every question's explanation for the correct answer and each wrong option, and
- the walkthroughs and labs against the official documents.
