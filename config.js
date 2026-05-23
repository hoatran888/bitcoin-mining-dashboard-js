module.exports = {
  MINER_HOST:      process.env.MINER_HOST      || '192.168.1.100',
  MINER_PORT:      parseInt(process.env.MINER_PORT || '4028'),
  F2POOL_ACCOUNT:  process.env.F2POOL_ACCOUNT  || 'your_f2pool_account',
  F2POOL_API_BASE: 'https://api.f2pool.com/bitcoin',
  BTC_PRICE_API:   'https://api.coindesk.com/v1/bpi/currentprice/USD.json',
  DB_PATH:         './mining_data.db',
  POLL_MINER_MS:   30_000,
  POLL_POOL_MS:    300_000,
  PORT:            3001,
};
