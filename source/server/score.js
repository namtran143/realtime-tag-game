let useSqlite = false;
let db = null;
try {
  // optional dependency
  const Database = (await import('better-sqlite3')).default;
  db = new Database(process.env.SCORE_DB || 'leaderboard.db');
  db.pragma('journal_mode = WAL');
  db.exec(`CREATE TABLE IF NOT EXISTS scores(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT, score REAL, ts INTEGER
  );`);
  useSqlite = true;
  console.log("[score] using SQLite leaderboard.db");
} catch (e) {
  console.log("[score] SQLite not available, using in-memory store");
}

const mem = [];

export async function saveScore(name, score) {
  if (useSqlite) {
    const stmt = db.prepare('INSERT INTO scores(name,score,ts) VALUES(?,?,?)');
    stmt.run(name, Number(score) || 0, Date.now());
  } else {
    mem.push({ name, score: Number(score)||0, ts: Date.now() });
  }
}

export async function topScores(n = 5) {
  if (useSqlite) {
    const stmt = db.prepare('SELECT name, score, ts FROM scores ORDER BY score DESC, ts ASC LIMIT ?');
    return stmt.all(n);
  } else {
    return mem.sort((a,b)=> b.score - a.score || a.ts - b.ts).slice(0, n);
  }
}
