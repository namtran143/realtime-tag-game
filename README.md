# Realtime Tag Game

Realtime Tag Game is a small real-time multiplayer browser game built with Node.js, Express, WebSocket and HTML5 Canvas.  
The project demonstrates client-server communication, real-time state synchronization, basic gameplay logic, score tracking and a simple leaderboard.

## Features

- Real-time multiplayer communication using WebSocket.
- Express server serving the browser client.
- HTML5 Canvas-based game board.
- Player movement using WASD or arrow keys.
- Tag gameplay logic with one player as the chaser.
- Score tracking based on survival time.
- Top-5 leaderboard stored with SQLite when available.
- Basic `/health`, `/leaderboard` and `/metrics` endpoints.

## Technologies

- Node.js
- Express
- WebSocket (`ws`)
- HTML5 Canvas
- JavaScript
- SQLite via `better-sqlite3`
- Prometheus client (`prom-client`)

## Project Structure

```text
realtime-tag-game/
├── package.json
├── package-lock.json
├── source/
│   ├── server/
│   │   ├── server.js
│   │   ├── metrics.js
│   │   ├── rooms.js
│   │   └── score.js
│   └── client/
│       └── public/
│           ├── index.html
│           ├── client.js
│           └── ui.js
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/namtran143/realtime-tag-game.git
cd realtime-tag-game
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the server

```bash
npm start
```

Open the application at:

```text
http://localhost:3000
```

To simulate multiple players, open the same URL in multiple browser tabs.

## Available Endpoints

```text
GET /              Browser game client
GET /health        Health check endpoint
GET /leaderboard   Top-5 leaderboard data
GET /metrics       Basic Prometheus metrics
```

## Notes

- `leaderboard.db` is generated automatically when the server runs.
- If SQLite is not available, the project falls back to an in-memory score store.
- This project is built for academic and portfolio purposes.
