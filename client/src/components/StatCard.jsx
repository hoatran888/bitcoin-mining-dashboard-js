import { Card, CardContent, Typography, Box } from '@mui/material';

export default function StatCard({ label, value, unit, color = 'text.primary', icon }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between">
          <Box>
            <Box display="flex" alignItems="baseline" gap={0.5}>
              <Typography variant="h5" fontWeight={700} color={color} lineHeight={1.1}>
                {value ?? '—'}
              </Typography>
              {unit && (
                <Typography variant="caption" color="text.secondary">
                  {unit}
                </Typography>
              )}
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ textTransform: 'uppercase', letterSpacing: '0.06em', mt: 0.5, display: 'block' }}
            >
              {label}
            </Typography>
          </Box>
          {icon && (
            <Box sx={{ color, opacity: 0.55, mt: 0.3 }}>
              {icon}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
