const net    = require('net');
const config = require('../config');

function cgminerCommand(command) {
  return new Promise((resolve) => {
    const client = new net.Socket();
    let raw = '';

    const done = (result) => {
      if (!client.destroyed) client.destroy();
      resolve(result);
    };

    const timer = setTimeout(() => done({ _error: 'timeout' }), 10_000);

    client.connect(config.MINER_PORT, config.MINER_HOST, () => {
      client.write(JSON.stringify({ command }));
    });

    client.on('data', (chunk) => {
      raw += chunk.toString();
      if (raw.includes('\x00')) {
        clearTimeout(timer);
        try { done(JSON.parse(raw.replace(/\x00/g, ''))); }
        catch { done({ _error: 'parse' }); }
      }
    });

    client.on('close', () => {
      clearTimeout(timer);
      if (raw) {
        try { resolve(JSON.parse(raw.replace(/\x00/g, ''))); }
        catch { resolve({ _error: 'parse on close' }); }
      }
    });

    client.on('error', (err) => {
      clearTimeout(timer);
      done({ _error: err.message });
    });
  });
}

async function getMinerData() {
  const [summaryResp, statsResp] = await Promise.all([
    cgminerCommand('summary'),
    cgminerCommand('stats'),
  ]);

  if (summaryResp._error) return null;

  try {
    const summary   = (summaryResp.SUMMARY || [{}])[0];
    const statsList = statsResp.STATS || [];

    // Find hardware block that contains temp fields (index 1 on Antminer S21)
    let hw = {};
    for (const block of statsList) {
      if (Object.keys(block).some(k => k.startsWith('temp'))) { hw = block; break; }
    }

    const temps = Object.entries(hw)
      .filter(([k, v]) => k.startsWith('temp') && typeof v === 'number' && v > 0)
      .map(([, v]) => v);

    return {
      hashrate_5s:     +((parseFloat(summary['GHS 5s'] || 0)) / 1000).toFixed(2),
      hashrate_avg:    +((parseFloat(summary['GHS av']  || 0)) / 1000).toFixed(2),
      temperature:     temps.length ? +Math.max(...temps).toFixed(1) : 0,
      fan_speed_in:    parseInt(hw.fan_in  || hw.Fan1 || 0),
      fan_speed_out:   parseInt(hw.fan_out || hw.Fan2 || 0),
      power_watts:     parseFloat(hw.Power || hw.power || 0),
      accepted_shares: parseInt(summary.Accepted || 0),
      rejected_shares: parseInt(summary.Rejected || 0),
      uptime_seconds:  parseInt(summary.Elapsed   || 0),
      is_online:       1,
    };
  } catch {
    return null;
  }
}

module.exports = { getMinerData };
