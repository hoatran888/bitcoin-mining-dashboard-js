import { useEffect, useState } from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import {
  ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Cell,
} from 'recharts';

const GRID = '#21262d';
const TICK = '#8b949e';

export default function EarningsChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res  = await fetch('/api/earnings/history?days=30');
        const rows = await res.json();
        if (active) setData(rows);
      } catch {}
    };
    load();
    const id = setInterval(load, 300_000);
    return () => { active = false; clearInterval(id); };
  }, []);

  const maxBtc = Math.max(...data.map(d => d.btc), 0);

  return (
    <Card>
      <CardContent>
        <Typography variant="subtitle2" color="text.secondary" mb={2}
          sx={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Daily Earnings — last 30 days (BTC)
        </Typography>

        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
            <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: TICK, fontSize: 10 }}
              tickFormatter={d => d.slice(5)}
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fill: TICK, fontSize: 11 }} tickFormatter={v => v.toFixed(6)} />
            <Tooltip
              contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8 }}
              labelStyle={{ color: '#8b949e' }}
              formatter={(v, name) => [
                name === 'btc' ? `${v.toFixed(8)} BTC` : `$${v.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                name === 'btc' ? 'Earned' : 'USD Value',
              ]}
            />
            <Bar dataKey="btc" radius={[4, 4, 0, 0]}>
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.btc >= maxBtc * 0.8 ? '#34d399' : '#1a6b4a'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
