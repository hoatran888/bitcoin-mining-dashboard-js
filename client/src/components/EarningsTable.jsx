import { useEffect, useState } from 'react';
import {
  Card, CardContent, Typography, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Box,
} from '@mui/material';

export default function EarningsTable() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res  = await fetch('/api/earnings/history?days=30');
        const data = await res.json();
        if (active) setRows([...data].reverse());
      } catch {}
    };
    load();
    const id = setInterval(load, 300_000);
    return () => { active = false; clearInterval(id); };
  }, []);

  const totalBtc = rows.reduce((s, r) => s + r.btc, 0);
  const totalUsd = rows.reduce((s, r) => s + r.usd, 0);

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="subtitle2" color="text.secondary"
            sx={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Earnings History (last 30 days)
          </Typography>
          {rows.length > 0 && (
            <Box textAlign="right">
              <Typography variant="body2" color="warning.main" fontWeight={600}>
                {totalBtc.toFixed(8)} BTC
              </Typography>
              <Typography variant="caption" color="text.secondary">
                ≈ ${totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </Typography>
            </Box>
          )}
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                {['Date', 'BTC Earned', 'USD Value', 'BTC Price'].map(h => (
                  <TableCell key={h} sx={{ color: 'text.secondary', fontSize: '0.7rem',
                    textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No earnings data yet — check back after your first mining day.
                  </TableCell>
                </TableRow>
              ) : rows.map((row) => (
                <TableRow key={row.date} hover>
                  <TableCell sx={{ fontFamily: 'monospace', color: 'text.primary' }}>
                    {row.date}
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', color: 'warning.main' }}>
                    {row.btc.toFixed(8)}
                  </TableCell>
                  <TableCell sx={{ color: 'secondary.main' }}>
                    ${row.usd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>
                    —
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}
