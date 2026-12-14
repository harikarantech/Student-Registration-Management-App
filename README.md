# Student Registration & Management App

A responsive React single-page app for registering students, browsing a searchable directory, editing records, and deleting them safely. Built as a Week 2 React project.

> **Screenshots:** add desktop and mobile screenshots here before publishing (for example `docs/desktop.png`, `docs/mobile.png`).

## Features

- Register students with a controlled form and field-level validation
- Required-field, email, phone, and year checks, plus case-insensitive duplicate checks for Student ID and email
- Student directory: table on desktop, stacked cards on mobile
- Instant search by name, student ID, email, or course
- Edit a record in place (updated by internal id, so nothing is duplicated)
- Delete with a confirmation dialog
- Total and visible counts, sort control, toast feedback
- Distinct empty-list and no-search-results states, with a "Load sample students" shortcut (fictional data)
- Records persist across refreshes using `localStorage`
- Keyboard accessible: visible labels, focus styles, `aria-invalid` and `aria-describedby` on errors, native `<dialog>` modals

## Tech stack

- React 18 and Vite 5
- Plain CSS (no UI framework, no Redux, no backend)
- Vitest and Testing Library for tests

## Getting started

```bash
npm install
npm run dev        # start the dev server (http://localhost:5173)
npm run build      # production build in dist/
npm run preview    # serve the production build
npm test           # run the test suite
```

## Project structure

```
src/
  components/   AppHeader, SummaryCards, SearchBar, StudentList, StudentRow,
                StudentCard, StudentForm, Modal, ConfirmDialog, Toast
  utils/        studentValidation.js, studentStorage.js, id.js
  data/         studentOptions.js (courses, years), sampleStudents.js (fictional)
  hooks/        useMediaQuery.js
  App.jsx       shared state (students, search, edit mode) and CRUD handlers
  styles.css
```

## How it works

- `App` owns the `students` array, the search query, sort, and edit mode. The filtered list is derived, never stored twice.
- `StudentForm` owns its temporary field values and errors, and calls `onSave(draft)` only after validation passes.
- Records use a stable internal `id` for React keys, edits, and deletes. `createdAt` is preserved on edit; `updatedAt` is refreshed.
- All browser storage code lives in `utils/studentStorage.js`. Corrupted JSON or blocked storage never crashes the app, and a warning banner appears if saving fails.

## Limitations

This is a frontend learning project. Student records are stored in the current browser using localStorage. Data is not shared across users or devices and should not be used for real student records. There is no authentication or backend.
