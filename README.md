# AI Powered Study Companion

A full-featured React study management app with AI assistance.

## Features

- **Dashboard** — Progress charts, stats, upcoming tasks, revision reminders, motivational quotes
- **Subjects & Topics** — Create subjects with color labels, manage topics with difficulty/status tracking
- **Study Tasks** — Full CRUD with tabs (All/Pending/Completed/Overdue/Revision), search, filter, sort
- **Revision Planner** — Calendar view, auto-schedule revisions when topics are completed
- **AI Assistant** — Generate summaries, practice questions, flashcards, and study plans via OpenAI

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## AI Setup

1. Get an API key from [platform.openai.com](https://platform.openai.com/api-keys)
2. Open the **AI Assistant** page
3. Enter your key in the sidebar — it's stored locally in your browser

## Tech Stack

| Package | Purpose |
|---|---|
| React 18 | UI framework |
| React Router DOM | Routing |
| Axios | HTTP requests |
| React Hook Form + Yup | Forms & validation |
| Recharts | Charts & graphs |
| React Calendar | Calendar component |
| Framer Motion | Animations |
| React Toastify | Notifications |
| React Icons | Icon library |
| date-fns | Date utilities |

## Project Structure

```
src/
  components/     # Reusable UI components
  context/        # StudyContext (global state)
  hooks/          # useTasks, useSubjects, useProgress, useDebounce
  pages/          # Dashboard, Subjects, Tasks, Revision, AITools
  services/       # aiService.js (OpenAI + Quotable API)
  utils/          # helpers.js
```
