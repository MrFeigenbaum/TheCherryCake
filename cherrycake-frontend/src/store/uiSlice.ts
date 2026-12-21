import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Theme = 'light' | 'dark';
export type ToastType = 'error' | 'success' | 'warning';

const THEME_KEY = 'cc_theme';
const LEGACY_THEME_KEY = 'cherry_theme';

function readInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY) || localStorage.getItem(LEGACY_THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Storage is blocked.
  }
  return 'dark';
}

function applyTheme(theme: Theme) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
  }
  try {
    localStorage.setItem(THEME_KEY, theme);
    localStorage.setItem(LEGACY_THEME_KEY, theme);
  } catch {
    // Nothing to do.
  }
}

const initialTheme = readInitialTheme();
if (typeof document !== 'undefined') {
  document.documentElement.setAttribute('data-theme', initialTheme);
}

export const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toast: '',
    toastType: 'error' as ToastType,
    theme: initialTheme,
    isCartDrawerOpen: false,
    isAboutModalOpen: false,
    isBookingModalOpen: false,
  },
  reducers: {
    showToast: (
      state,
      action: PayloadAction<string | { type?: ToastType; message?: string }>,
    ) => {
      if (typeof action.payload === 'string') {
        state.toast = action.payload;
        state.toastType = 'error';
      } else {
        state.toast = action.payload?.message || 'Cannot reach the server. Please try again.';
        state.toastType = action.payload?.type || 'error';
      }
    },

    hideToast: (state) => {
      state.toast = '';
    },

    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(state.theme);
    },

    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
      applyTheme(state.theme);
    },

    openCartDrawer: (state) => {
      state.isCartDrawerOpen = true;
    },
    closeCartDrawer: (state) => {
      state.isCartDrawerOpen = false;
    },
    toggleCartDrawer: (state) => {
      state.isCartDrawerOpen = !state.isCartDrawerOpen;
    },
    openAboutModal: (state) => {
      state.isAboutModalOpen = true;
    },
    closeAboutModal: (state) => {
      state.isAboutModalOpen = false;
    },
    openBookingModal: (state) => {
      state.isBookingModalOpen = true;
    },
    closeBookingModal: (state) => {
      state.isBookingModalOpen = false;
    },
  },
});

export const {
  showToast,
  hideToast,
  toggleTheme,
  setTheme,
  openCartDrawer,
  closeCartDrawer,
  toggleCartDrawer,
  openAboutModal,
  closeAboutModal,
  openBookingModal,
  closeBookingModal,
} = uiSlice.actions;

export default uiSlice.reducer;
