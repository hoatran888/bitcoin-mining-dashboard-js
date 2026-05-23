import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary:    { main: '#3b82f6' },
    secondary:  { main: '#34d399' },
    warning:    { main: '#f0a830' },
    error:      { main: '#f85149' },
    background: { default: '#0d1117', paper: '#161b22' },
    text:       { primary: '#e6edf3', secondary: '#8b949e' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { border: '1px solid #30363d', backgroundImage: 'none' },
      },
    },
    MuiTableCell: {
      styleOverrides: { root: { borderColor: '#21262d' } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
  },
  typography: {
    fontFamily: '"Segoe UI", system-ui, sans-serif',
  },
});

export default theme;
