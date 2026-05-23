const config = require('../config');

async function getPoolStats() {
  try {
    const res  = await fetch(`${config.F2POOL_API_BASE}/${config.F2POOL_ACCOUNT}`,
                             { signal: AbortSignal.timeout(15_000) });
    const data = await res.json();

    const workersOnline = (data.worker_status_list || [])
      .filter(w => w.hashes_last_share > 0).length;

    return {
      hashrate_1h:            +((data.hashes_last_hour || 0) / 3600  / 1e12).toFixed(2),
      hashrate_24h:           +((data.hashes_last_day  || 0) / 86400 / 1e12).toFixed(2),
      unpaid_balance:         parseFloat(data.balance       || 0),
      paid_total:             parseFloat(data.paid          || 0),
      workers_online:         workersOnline,
      earnings_yesterday_btc: parseFloat(data.value_last_day || 0),
    };
  } catch {
    return null;
  }
}

async function getBtcPrice() {
  try {
    const res  = await fetch(config.BTC_PRICE_API, { signal: AbortSignal.timeout(10_000) });
    const data = await res.json();
    return parseFloat(data.bpi.USD.rate_float);
  } catch {
    return 0;
  }
}

module.exports = { getPoolStats, getBtcPrice };
