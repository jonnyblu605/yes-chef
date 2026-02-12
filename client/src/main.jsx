import React from 'react'
import ReactDOM from 'react-dom/client'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import App from './App'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#c56b44',
      contrastText: '#fff8f0',
    },
    secondary: {
      main: '#7a8b6d',
    },
    background: {
      default: '#f7f1e8',
      paper: '#fff8ef',
    },
    text: {
      primary: '#3d2a1d',
      secondary: '#6d5a4b',
    },
    divider: 'rgba(120, 96, 77, 0.22)',
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: '"Nunito", "Segoe UI", sans-serif',
    h1: { fontFamily: '"Merriweather", serif', fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontFamily: '"Merriweather", serif', fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontFamily: '"Merriweather", serif', fontWeight: 700, letterSpacing: '-0.01em' },
    h4: { fontFamily: '"Merriweather", serif', fontWeight: 700, letterSpacing: '-0.01em' },
    h5: { fontFamily: '"Merriweather", serif', fontWeight: 700 },
    h6: { fontFamily: '"Merriweather", serif', fontWeight: 700 },
    subtitle1: { fontWeight: 700 },
    subtitle2: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 700, letterSpacing: '0.02em' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'linear-gradient(180deg, #f7f1e8 0%, #f2e6d6 100%)',
          minHeight: '100vh',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 245, 231, 0.92)',
          color: '#3d2a1d',
          backdropFilter: 'blur(10px)',
          border: 'none',
          borderBottom: '1px solid rgba(120, 96, 77, 0.2)',
          boxShadow: 'none',
          backgroundImage: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'linear-gradient(180deg, rgba(255, 255, 255, 0.9), rgba(255, 248, 239, 0.95))',
          border: '1px solid rgba(120, 96, 77, 0.15)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid rgba(120, 96, 77, 0.18)',
          boxShadow: '0 10px 24px rgba(76, 54, 40, 0.1)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
        },
        contained: {
          boxShadow: '0 10px 18px rgba(197, 107, 68, 0.25)',
        },
        outlined: {
          borderWidth: '1.5px',
          backgroundColor: 'rgba(255, 248, 239, 0.7)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 600,
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: '1px solid rgba(120, 96, 77, 0.16)',
          boxShadow: 'none',
          '&:before': {
            display: 'none',
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 4,
          borderRadius: 4,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(255, 252, 248, 0.9)',
          borderRadius: 14,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          marginBottom: 4,
          '&.Mui-selected': {
            backgroundColor: 'rgba(197, 107, 68, 0.12)',
          },
          '&.Mui-selected:hover': {
            backgroundColor: 'rgba(197, 107, 68, 0.18)',
          },
        },
      },
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
)
