const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const hudCnt = document.getElementById("cnt");
const hudRole = document.getElementById("role");
const hudPing = document.getElementById("ping");

let me = { id: null, it: false };
let world = { w: canvas.width, h: canvas.height };
let players = new Map();
let keys = { up:false, down:false, left:false, right:false };
let inputSeq = 0;

const ws = new WebSocket(getWsURL());

ws.onopen = () => console.log("[ws] open");
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.t === "welcome") {
    me.id = msg.id; world = msg.world || world;
  } else if (msg.t === "state") {
    players.clear();
    for (const p of msg.players) players.set(p.id, p);
    const meP = players.get(me.id);
    if (meP) me.it = !!meP.it;
    hudCnt.textContent = players.size;
    hudRole.textContent = me.it ? "IT" : "RUN";
    hudRole.style.background = me.it ? "#ff4d6d" : "#2b8cff";
  } else if (msg.t === "join" || msg.t === "leave") {
    // optional UI
  } else if (msg.t === "pong") {
    const rtt = Date.now() - msg.at;
    hudPing.textContent = rtt;
  } else if (msg.t === "round.reset") {
    // optional visual cue
  }
};

setInterval(() => {
  if (ws.readyState === 1) ws.send(JSON.stringify({ t:"ping", at: Date.now() }));
}, 2000);

window.addEventListener("keydown", (e) => setKey(e.code, true));
window.addEventListener("keyup", (e) => setKey(e.code, false));
function setKey(code, on) {
  let changed = true;
  if (code === "KeyW" || code === "ArrowUp") keys.up = on;
  else if (code === "KeyS" || code === "ArrowDown") keys.down = on;
  else if (code === "KeyA" || code === "ArrowLeft") keys.left = on;
  else if (code === "KeyD" || code === "ArrowRight") keys.right = on;
  else changed = false;
  if (changed) sendInput();
}
function sendInput() {
  if (ws.readyState !== 1) return;
  ws.send(JSON.stringify({ t: "input", seq: ++inputSeq, keys }));
}

function loop() { requestAnimationFrame(loop); draw(); }
loop();

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#2f3355";
  ctx.strokeRect(0.5, 0.5, canvas.width-1, canvas.height-1);

  for (const p of players.values()) {
    const isMe = p.id === me.id;
    ctx.beginPath();
    ctx.arc(p.x, p.y, isMe ? 12 : 10, 0, Math.PI*2);
    ctx.fillStyle = p.it ? "#ff4d6d" : "#42d392";
    ctx.fill();
    ctx.fillStyle = "#e8e8f0";
    ctx.font = "12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(`${p.name} ${p.score.toFixed(1)}`, p.x, p.y - 16);
  }
  ctx.fillStyle = "#7f86b0";
  ctx.textAlign = "left";
  ctx.fillText("Move: WASD / Arrow keys — IT (đỏ) đuổi RUN (xanh).", 12, canvas.height - 14);
}

function getWsURL() {
  const loc = window.location;
  const proto = loc.protocol === "https:" ? "wss" : "ws";
  return `${proto}://${loc.host}`;
}
