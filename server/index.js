const express          = require('express');
const path             = require('path');
const db               = require('./db');
const { startScheduler } = require('./scheduler');
const config           = require('../config');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/dist')));

function fmtUptime(s) {
  s = s || 0;
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d}d ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m`;
}

// ── API ──────────────────────────────────────────────────────────────────────

app.get('/api/stats', (_req, res) => {
  const miner  = db.prepare(`SELECT * FROM miner_snapshots ORDER BY id DESC LIMIT 1`).get();
  const pool   = db.prepare(`SELECT * FROM pool_snapshots  ORDER BY id DESC LIMIT 1`).get();
  const btcRow = db.prepare(`SELECT * FROM btc_prices      ORDER BY id DESC LIMIT 1`).get();

  res.json({
    miner: miner
      ? { ...miner, is_online: !!miner.is_online, uptime_str: fmtUptime(miner.uptime_seconds) }
      : null,
    pool:          pool   || null,
    btc_price_usd: btcRow?.price_usd || 0,
  });
});

app.get('/api/hashrate/history', (req, res) => {
  const hours = parseInt(req.query.hours || '24');
  const rows  = db.prepare(`
    SELECT timestamp, hashrate_5s AS hashrate, temperature AS temp
    FROM   miner_snapshots
    WHERE  timestamp >= datetime('now', ?)
    ORDER  BY id ASC
  `).all(`-${hours} hours`);
  res.json(rows);
});

app.get('/api/earnings/history', (req, res) => {
  const days = parseInt(req.query.days || '30');
  const rows = db.prepare(`
    SELECT date, amount_btc AS btc, amount_usd AS usd
    FROM   earnings
    ORDER  BY date DESC
    LIMIT  ?
  `).all(days);
  res.json([...rows].reverse());
});

app.get('/api/earnings/summary', (_req, res) => {
  const row = db.prepare(`
    SELECT COALESCE(SUM(amount_btc),0) AS total_btc,
           COALESCE(SUM(amount_usd),0) AS total_usd
    FROM   earnings
    WHERE  date >= date('now', '-30 days')
  `).get();
  res.json(row);
});

// SPA fallback
app.get('*', (_req, res) =>
  res.sendFile(path.join(__dirname, '../client/dist/index.html'))
);

startScheduler();
app.listen(config.PORT, () =>
  console.log(`⛏  Mining dashboard → http://localhost:${config.PORT}`)
);
