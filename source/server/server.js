import express from "express";
import { WebSocketServer } from "ws";
import { v4 as uuidv4 } from "uuid";
import compression from "compression";
import dotenv from "dotenv";
import { register, metricsMiddleware, trackWsClientsGauge, tickHistogram } from "./metrics.js";
import { saveScore, topScores } from "./score.js";

dotenv.config();

const PORT = process.env.PORT || 3000;
const TICKRATE = 30;           // Hz simulation
const BROADCAST_RATE = 10;     // Hz snapshots
const TAG_RADIUS = 24;         // px
const WORLD = { w: 1200, h: 700 };
const SPEED = 220;             // px/s
const ROUND_SEC = Number(process.env.ROUND_SEC || 60);

const app = express();
app.use(compression());
app.use(express.static("source/client/public"));

app.get("/health", (_req, res) => res.json({ ok: true }));
app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});
app.get("/leaderboard", async (_req, res) => {
  const rows = await topScores(5);
  res.json({ top: rows });
});

const server = app.listen(PORT, () => {
  console.log(`[server] http://localhost:${PORT}`);
});

// --- WebSocket ---
const wss = new WebSocketServer({ server });
trackWsClientsGauge(wss);

const players = new Map(); // id -> player
let lastBroadcast = 0;
let roundStart = Date.now();

wss.on("connection", (ws) => {
  const id = uuidv4();
  const spawn = spawnPoint();
  const isFirst = players.size === 0;
  const name = `P${String(players.size + 1).padStart(2, "0")}`;

  players.set(id, {
    id, name,
    x: spawn.x, y: spawn.y,
    vx: 0, vy: 0,
    it: isFirst,
    score: 0,
    lastInputSeq: 0,
    lastHeard: Date.now(),
    ws
  });

  ws.send(JSON.stringify({ t: "welcome", id, world: WORLD }));
  broadcast({ t: "join", id });

  ws.on("message", (buf) => {
    const startTick = Date.now();
    let msg; try { msg = JSON.parse(buf.toString()); } catch { return; }
    if (msg.t === "input") {
      const p = players.get(id); if (!p) return;
      p.lastHeard = Date.now();
      if (typeof msg.seq === "number" && msg.seq <= p.lastInputSeq) return;
      p.lastInputSeq = msg.seq;
      const k = msg.keys || {};
      const ax = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      const ay = (k.down ? 1 : 0) - (k.up ? 1 : 0);
      const len = Math.hypot(ax, ay) || 1;
      p.vx = (ax / len) * SPEED;
      p.vy = (ay / len) * SPEED;
    } else if (msg.t === "ping") {
      ws.send(JSON.stringify({ t: "pong", at: msg.at }));
    }
    tickHistogram.observe((Date.now() - startTick) / 1000);
  });

  ws.on("close", async () => {
    const p = players.get(id);
    if (p) {
      // persist score (optional)
      try { await saveScore(p.name, p.score); } catch {}
    }
    players.delete(id);
    if (![...players.values()].some((x) => x.it)) {
      const next = pickAnyPlayer(); if (next) next.it = true;
    }
    broadcast({ t: "leave", id });
  });
});

// --- Game loop ---
let last = Date.now();
setInterval(() => {
  const now = Date.now();
  const dt = (now - last) / 1000;
  last = now;
  simulate(dt);
  if (now - lastBroadcast >= 1000 / BROADCAST_RATE) {
    lastBroadcast = now;
    sendState();
  }
  // AFK cleanup (30s)
  for (const p of players.values()) {
    if (now - p.lastHeard > 30000) {
      try { p.ws.close(); } catch {}
      players.delete(p.id);
    }
  }
  // round reset
  if ((now - roundStart) / 1000 >= ROUND_SEC) {
    roundStart = now;
    resetRound();
  }
}, 1000 / TICKRATE);

function simulate(dt) {
  for (const p of players.values()) {
    p.x = clamp(p.x + p.vx * dt, 10, WORLD.w - 10);
    p.y = clamp(p.y + p.vy * dt, 10, WORLD.h - 10);
  }
  for (const p of players.values()) if (!p.it) p.score += dt;

  const itPlayer = [...players.values()].find((p) => p.it);
  if (!itPlayer) { const any = pickAnyPlayer(); if (any) any.it = true; return; }
  let nearest = null, nearestD = Infinity;
  for (const p of players.values()) {
    if (p.id === itPlayer.id) continue;
    const d = Math.hypot(itPlayer.x - p.x, itPlayer.y - p.y);
    if (d <= TAG_RADIUS && d < nearestD) { nearest = p; nearestD = d; }
  }
  if (nearest) { itPlayer.it = false; nearest.it = true; }
}

function resetRound() {
  const any = pickAnyPlayer();
  if (any) {
    for (const p of players.values()) p.it = false;
    any.it = true;
    broadcast({ t: "round.reset", by: any.id });
  }
}

function sendState() {
  const snapshot = {
    t: "state",
    now: Date.now(),
    players: [...players.values()].map((p) => ({
      id: p.id, name: p.name, x: p.x, y: p.y, it: p.it, score: +p.score.toFixed(1)
    }))
  };
  broadcast(snapshot);
}

function broadcast(obj) {
  const s = JSON.stringify(obj);
  for (const p of players.values()) {
    if (p.ws.readyState === 1) p.ws.send(s);
  }
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function spawnPoint() { return { x: 60 + Math.random() * (WORLD.w - 120), y: 60 + Math.random() * (WORLD.h - 120) }; }
function pickAnyPlayer() { return players.values().next().value || null; }
