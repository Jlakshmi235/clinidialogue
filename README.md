# CliniDialogue

A frontend prototype for medical students to practice clinical history taking.

## Run locally

Requires Node.js and Git LFS for the demo video.

```bash
git lfs install
git lfs pull
npm run dev
```

Open http://localhost:5187. No npm dependencies are required.

## Features

- Recommended cases and a searchable, paginated case library
- Patient intake summaries with vital signs
- Recorded patient and caregiver conversation with synchronized transcript
- Structured notes saved locally in the browser
- Pause/resume, session completion, and side-by-side notes review
- Feedback with annotated playback and history-topic coverage
- Print-to-PDF export and a simulated email sharing dialog

## Demo limitations

This is a frontend demonstration, not a clinical assessment tool. Patient replies are scripted, the microphone is a visual toggle, login and email sending are simulated, and dashboard metrics include sample data. The recorded conversation and its annotations concern Robert Wilson's chest-pain case. Feedback combines keyword checks with curated observations. Notes and sessions are stored on the current device only.

The repository uses Git LFS for `demo.mov`.

## Validation

```bash
npm run check
```
