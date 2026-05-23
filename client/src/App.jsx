import { useState, useEffect, useCallback } from 'react';
import {
  Box, Container, Grid, Typography, Chip, Divider,
} from '@mui/material';
import BoltIcon          from '@mui/icons-material/Bolt';
import ThermostatIcon    from '@mui/icons-material/Thermostat';
import AirIcon           from '@mui/icons-material/Air';
import CheckCircleIcon   from '@mui/icons-material/CheckCircle';
import CancelIcon        from '@mui/icons-material/Cancel';
import GroupIcon         from '@mui/icons-material/Group';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import TimerIcon         from '@mui/icons-material/Timer';
import StatCard          from './components/StatCard';
import HashrateChart     from './components/HashrateChart';
import EarningsChart     from './components/EarningsChart';
import EarningsTable     from './components/EarningsTable';

const REFRESH_MS = 30_000;

function tempColor(t) {
  if (t >= 85) return 'error.main';
  if (t >= 75) return 'warning.main';
  return 'success.main';
}

function rejectColor(pct) {
  return pct > 1 ? 'error.main' : 'text.secondary';
}

export default function App() {
  const [stats,     setStats]     = useState(null);
  const [countdown, setCountdown] = useState(REFRESH_MS / 1000);
  const [summary,   setSummary]   = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      const [statsRes, sumRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/earnings/summary'),
      ]);
      setStats(await statsRes.json());
      setSummary(await sumRes.json());
      setCountdown(REFRESH_MS / 1000);
    } catch {}
  }, []);

  useEffect(() => {
    fetchStats();
    const id = setInterval(fetchStats, REFRESH_MS);
    return () => clearInterval(id);
  }, [fetchStats]);

  useEffect(() => {
    const id = setInterval(() => setCountdown(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  const m = stats?.miner;
  const p = stats?.pool;
  const btcPrice = stats?.btc_price_usd ?? 0;

  const rejectPct = m
    ? ((m.accepted_shares + m.rejected_shares) > 0
        ? ((m.rejected_shares / (m.accepted_shares + m.rejected_shares)) * 100).toFixed(2)
        : '0.00')
    : '—';

  const unpaidUsd = p
    ? (p.unpaid_balance * btcPrice).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '0.00';

  const isOnline = m?.is_online ?? false;

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">

        {/* ── Header ── */}
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={4}>
          <Box>
            <Typography variant="h5" fontWeight={700} color="text.primary">
              ⛏ Bitcoin Mining Dashboard
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Antminer S21 · F2Pool
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Chip
              label={isOnline ? '● ONLINE' : '● OFFLINE'}
              size="small"
              sx={{
                bgcolor: isOnline ? 'rgba(63,185,80,0.15)' : 'rgba(248,81,73,0.15)',
                color:   isOnline ? 'success.main' : 'error.main',
                border: `1px solid`,
                borderColor: isOnline ? 'success.main' : 'error.main',
                fontWeight: 700,
              }}
            />
            <Typography variant="caption" color="text.secondary">
              Refresh in {countdown}s
            </Typography>
          </Box>
        </Box>

        {/* ── BTC Price + Unpaid Banner ── */}
        <Box
          sx={{
            bgcolor: 'background.paper', border: '1px solid #30363d',
            borderRadius: 3, p: 2.5, mb: 3,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 2,
          }}
        >
          <Box display="flex" alignItems="center" gap={2}>
            <Typography fontSize="2rem">₿</Typography>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                BTC / USD
              </Typography>
              <Typography variant="h6" fontWeight={700} color="warning.main">
                ${btcPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
          </Box>

          <Divider orientation="vertical" flexItem sx={{ borderColor: '#30363d' }} />

          <Box textAlign={{ xs: 'left', sm: 'right' }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Unpaid Balance
            </Typography>
            <Typography variant="h6" fontWeight={700} color="success.main">
              {p ? p.unpaid_balance.toFixed(8) : '—'} BTC
            </Typography>
            <Typography variant="caption" color="text.secondary">≈ ${unpaidUsd}</Typography>
          </Box>

          <Divider orientation="vertical" flexItem sx={{ borderColor: '#30363d' }} />

          <Box textAlign={{ xs: 'left', sm: 'right' }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              30-Day Total
            </Typography>
            <Typography variant="h6" fontWeight={700} color="success.light">
              {summary ? summary.total_btc.toFixed(8) : '—'} BTC
            </Typography>
            <Typography variant="caption" color="text.secondary">
              ≈ ${summary ? summary.total_usd.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '0.00'}
            </Typography>
          </Box>
        </Box>

        {/* ── Miner Hardware Stats ── */}
        <Typography variant="overline" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
          Miner Hardware
        </Typography>
        <Grid container spacing={2} mb={3}>
          <Grid item xs={6} sm={4} md={2}>
            <StatCard
              label="Hashrate (5s)"
              value={m?.hashrate_5s ?? '—'}
              unit="TH/s"
              color="primary.main"
              icon={<BoltIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <StatCard
              label="Hashrate (avg)"
              value={m?.hashrate_avg ?? '—'}
              unit="TH/s"
              color="primary.light"
              icon={<BoltIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <StatCard
              label="Board Temp"
              value={m?.temperature ?? '—'}
              unit="°C"
              color={m ? tempColor(m.temperature) : 'text.primary'}
              icon={<ThermostatIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <StatCard
              label="Fan In"
              value={m?.fan_speed_in ?? '—'}
              unit="RPM"
              color="info.main"
              icon={<AirIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <StatCard
              label="Fan Out"
              value={m?.fan_speed_out ?? '—'}
              unit="RPM"
              color="info.light"
              icon={<AirIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <StatCard
              label="Power Draw"
              value={m?.power_watts ?? '—'}
              unit="W"
              color="warning.main"
              icon={<BoltIcon />}
            />
          </Grid>
        </Grid>

        {/* ── Share + Pool Stats ── */}
        <Typography variant="overline" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
          Shares &amp; Pool
        </Typography>
        <Grid container spacing={2} mb={4}>
          <Grid item xs={6} sm={3}>
            <StatCard
              label="Accepted Shares"
              value={m?.accepted_shares?.toLocaleString() ?? '—'}
              color="success.main"
              icon={<CheckCircleIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard
              label="Reject Rate"
              value={rejectPct}
              unit="%"
              color={rejectColor(parseFloat(rejectPct))}
              icon={<CancelIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard
              label="Pool Hashrate (1h)"
              value={p?.hashrate_1h ?? '—'}
              unit="TH/s"
              color="secondary.main"
              icon={<BoltIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard
              label="Workers Online"
              value={p?.workers_online ?? '—'}
              color="secondary.light"
              icon={<GroupIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard
              label="Uptime"
              value={m?.uptime_str ?? '—'}
              color="text.primary"
              icon={<TimerIcon />}
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatCard
              label="Total Paid (all-time)"
              value={p ? p.paid_total.toFixed(6) : '—'}
              unit="BTC"
              color="warning.light"
              icon={<AccountBalanceWalletIcon />}
            />
          </Grid>
        </Grid>

        {/* ── Charts ── */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={6}>
            <HashrateChart />
          </Grid>
          <Grid item xs={12} md={6}>
            <EarningsChart />
          </Grid>
        </Grid>

        {/* ── Earnings Table ── */}
        <EarningsTable />

      </Container>
    </Box>
  );
}
