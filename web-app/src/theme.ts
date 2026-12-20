import { createTheme } from '@mui/material/styles';

export const palette = {
  christmasRed: '#B42332',
  christmasRedDark: '#861B27',
  christmasGreen: '#145A3A',
  christmasGreenDark: '#0C3F29',
  gold: '#E5B85C',
  cream: '#FFF9F2',
  paper: '#FFFFFF',
  ink: '#30251F',
};

const heading = '"Bricolage Grotesque", "Be Vietnam Pro", system-ui, sans-serif';

export const theme = createTheme({
  palette: {
    primary: {
      main: palette.christmasRed,
      light: '#D94B58',
      dark: palette.christmasRedDark,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: palette.christmasGreen,
      light: '#287A51',
      dark: palette.christmasGreenDark,
      contrastText: '#FFFFFF',
    },
    error: { main: '#C62828' },
    success: { main: '#23834D' },
    warning: { main: palette.gold },
    background: {
      default: palette.cream,
      paper: palette.paper,
    },
    text: {
      primary: palette.ink,
      secondary: '#786A61',
    },
    divider: '#F0E2D7',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
    h1: { fontFamily: heading, fontWeight: 800 },
    h2: { fontFamily: heading, fontWeight: 800 },
    h3: { fontFamily: heading, fontWeight: 750 },
    h4: { fontFamily: heading, fontWeight: 750 },
    h5: { fontFamily: heading, fontWeight: 700 },
    h6: { fontFamily: heading, fontWeight: 700 },
    button: {
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 20px',
          fontWeight: 700,
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        root: {
          borderRadius: 16,
          borderColor: '#F0E2D7',
          boxShadow: '0 4px 18px rgba(48,37,31,0.05)',
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small', fullWidth: true },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0 },
    },
  },
});
