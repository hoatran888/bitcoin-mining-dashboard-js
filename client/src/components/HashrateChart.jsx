import { useEffect, useState } from 'react';
import { Card, CardContent, Typography, Box, ToggleButtonGroup, ToggleButton } from '@mui/material';
import {
  ResponsiveContainer, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
} from 'recharts';

const GRID  = '#21262d';
const TICK  = '#8b949e';

function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function HashrateChart() {
  const [data,  setData]  = useState([]);
  const [hours, setHours] = useState(24);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/hashrate/history?hours=${hours}`);
        const rows = await res.json();
        if (active) setData(rows.map(r => ({ ...r, time: fmtTime(r.timestamp) })));
      } catch {}
    };
    load();
    const id = setInterval(load, 30_000);
    return () => { active = false; clearInterval(id); };
  }, [hours]);

  const avg = data.length
    ? (data.reduce((s, r) => s + r.hashrate, 0) / data.length).toFixed(1)
    : null;

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary"
              sx={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Hashrate (TH/s)
            </Typography>
            {avg && (
              <Typography variant="caption" color="text.secondary">
                avg {avg} TH/s
              </Typography>
            )}
          </Box>
          <ToggleButtonGroup
            value={hours} exclusive size="small"
            onChange={(_, v) => v && setHours(v)}
          >
            {[6, 12, 24].map(h => (
              <ToggleButton key={h} value={h} sx={{ px: 1.5, py: 0.25, fontSize: '0.7rem' }}>
                {h}h
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>

        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
            <CartesianGrid stroke={GRID} strokeDasharray="3 3" />
            <XAxis dataKey="time" tick={{ fill: TICK, fontSize: 11 }} interval="preserveStartEnd" />
            <YAxis tick={{ fill: TICK, fontSize: 11 }} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8 }}
              labelStyle={{ color: '#8b949e' }}
              formatter={(v) => [`${v} TH/s`, 'Hashrate']}
            />
            {avg && <ReferenceLine y={parseFloat(avg)} stroke="#8b949e" strokeDasharray="4 4" />}
            <Line
              type="monotone" dataKey="hashrate"
              stroke="#3b82f6" strokeWidth={2}
              dot={false} activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
