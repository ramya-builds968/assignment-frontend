# Assignment App - Frontend

A React (Vite) frontend for the assignment app. Admins create timed assignments, and students start them, submit an answer and a link before the deadline, and see an automatic score.

Backend repo: https://github.com/ramya-builds968/assignment-app

## Features

- Register and log in as a student or an admin
- Admin: create assignments (title, description, time limit)
- Student: start an assignment and see a live countdown to the deadline
- Submit an answer and an optional link, then see the score and 3 checks
- Attempts after the deadline are marked as timed out
- Log out

## How to run

1. Start the backend first (see its README). It runs on http://localhost:3000.
2. In this folder, install and start the frontend:

```
npm install
npm run dev
```

3. Open http://localhost:5173

If your backend uses a different port, change `BASE_URL` at the top of `src/api.js`.

## Project structure

- `src/api.js` - all calls to the backend, and the login token handling
- `src/Login.jsx` - login and register screen
- `src/Assignments.jsx` - assignment list, and the create form for admins
- `src/Attempt.jsx` - timer, answer form, and result page
- `src/App.jsx` - navbar, logout, and which screen to show

## Known limitation

The app remembers which attempt belongs to you inside the browser. In a new browser, an already-started assignment shows "You already started this assignment" until a "my attempts" backend route is added.