# Realtime Tag Game

A minimal real-time multiplayer tag game built with **Node.js**, **Express**, **WebSocket (ws)** and **HTML5 Canvas**.  
The project demonstrates a simple client-server architecture, real-time player synchronization, room/gameplay logic, scoring and a leaderboard.

## Features

- Real-time multiplayer communication using WebSocket
- Express server serving the client application
- HTML5 Canvas client interface
- Player movement and tag gameplay logic
- Score tracking and leaderboard
- Basic health check and metrics endpoints

## Technologies

- Node.js
- Express
- WebSocket (`ws`)
- HTML5, CSS, JavaScript
- SQLite via `better-sqlite3` for leaderboard storage
- Prometheus client for basic metrics

## Project Structure

```text
realtime-tag-game/
├── package.json
├── package-lock.json
├── source/
│   ├── server/
│   │   ├── server.js
│   │   ├── rooms.js
│   │   ├── score.js
│   │   └── metrics.js
│   └── client/
│       └── public/
│           ├── index.html
│           ├── client.js
│           └── ui.js
└── INSTRUCTION.md
```

## How to Run

```bash
npm install
npm start
```

Then open:

```text
http://localhost:3000
```

Open the URL in multiple browser tabs to simulate multiple players.

## Notes

- `leaderboard.db` is generated automatically when the server runs.
- `node_modules/`, `.git/`, local database files and temporary files are intentionally excluded from this repository.
