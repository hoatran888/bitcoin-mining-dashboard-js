const db             = require('./db');
const { getMinerData }          = require('./miner');
const { getPoolStats, getBtcPrice } = require('./pool');
const config         = require('../config');

async function pollMiner() {
  const data = await getMinerData();
  if (data) {
    db.prepare(`
      INSERT INTO miner_snapshots
        (hashrate_5s, hashrate_avg, temperature, fan_speed_in, fan_speed_out,
         power_watts, accepted_shares, rejected_shares, uptime_seconds, is_online)
      VALUES (?,?,?,?,?,?,?,?,?,1)
    `).run(
      data.hashrate_5s, data.hashrate_avg, data.temperature,
      data.fan_speed_in, data.fan_speed_out, data.power_watts,
      data.accepted_shares, data.rejected_shares, data.uptime_seconds,
    );
  } else {
    db.prepare(`INSERT INTO miner_snapshots (is_online) VALUES (0)`).run();
  }
}

async function pollPool() {
  const [poolData, btcPrice] = await Promise.all([getPoolStats(), getBtcPrice()]);

  if (poolData) {
    db.prepare(`
      INSERT INTO pool_snapshots
        (hashrate_1h, hashrate_24h, unpaid_balance, paid_total, workers_online)
      VALUES (?,?,?,?,?)
    `).run(
      poolData.hashrate_1h, poolData.hashrate_24h,
      poolData.unpaid_balance, poolData.paid_total, poolData.workers_online,
    );
  }

  if (btcPrice) {
    db.prepare(`INSERT INTO btc_prices (price_usd) VALUES (?)`).run(btcPrice);
  }

  if (poolData && btcPrice) {
    const today     = new Date().toISOString().slice(0, 10);
    const btcEarned = poolData.earnings_yesterday_btc;
    db.prepare(`
      INSERT INTO earnings (date, amount_btc, amount_usd, btc_price_usd)
      VALUES (?,?,?,?)
      ON CONFLICT(date) DO UPDATE SET
        amount_btc    = excluded.amount_btc,
        amount_usd    = excluded.amount_usd,
        btc_price_usd = excluded.btc_price_usd
    `).run(today, btcEarned, +(btcEarned * btcPrice).toFixed(2), btcPrice);
  }
}

function startScheduler() {
  pollMiner();
  pollPool();
  setInterval(pollMiner, config.POLL_MINER_MS);
  setInterval(pollPool,  config.POLL_POOL_MS);
}

module.exports = { startScheduler };
