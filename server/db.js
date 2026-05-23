const Database = require('better-sqlite3');
const config   = require('../config');

const db = new Database(config.DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS miner_snapshots (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp       TEXT    DEFAULT (datetime('now')),
    hashrate_5s     REAL    DEFAULT 0,
    hashrate_avg    REAL    DEFAULT 0,
    temperature     REAL    DEFAULT 0,
    fan_speed_in    INTEGER DEFAULT 0,
    fan_speed_out   INTEGER DEFAULT 0,
    power_watts     REAL    DEFAULT 0,
    accepted_shares INTEGER DEFAULT 0,
    rejected_shares INTEGER DEFAULT 0,
    uptime_seconds  INTEGER DEFAULT 0,
    is_online       INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS pool_snapshots (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp       TEXT    DEFAULT (datetime('now')),
    hashrate_1h     REAL    DEFAULT 0,
    hashrate_24h    REAL    DEFAULT 0,
    unpaid_balance  REAL    DEFAULT 0,
    paid_total      REAL    DEFAULT 0,
    workers_online  INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS earnings (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    date          TEXT UNIQUE,
    amount_btc    REAL DEFAULT 0,
    amount_usd    REAL DEFAULT 0,
    btc_price_usd REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS btc_prices (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT DEFAULT (datetime('now')),
    price_usd REAL DEFAULT 0
  );
`);

module.exports = db;
