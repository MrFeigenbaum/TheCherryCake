import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  DEFAULT_LANGUAGE,
  REGION_TO_LANGUAGE,
  isSupportedLanguage,
  type SupportedLanguage,
} from '../i18n/languages';

const LANGUAGE_KEY = 'cc_language';

function readSavedLanguage(): SupportedLanguage | null {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    return isSupportedLanguage(saved) ? saved : null;
  } catch {
    return null;
  }
}

function saveLanguage(code: SupportedLanguage) {
  try {
    localStorage.setItem(LANGUAGE_KEY, code);
  } catch {
    // Storage is blocked: the choice lasts for this page only.
  }
}

export type LanguageState = {
  current: SupportedLanguage;
  chosen: boolean;
};

const savedLanguage = readSavedLanguage();

const initialLanguageState: LanguageState = {
  current: savedLanguage ?? DEFAULT_LANGUAGE,
  chosen: savedLanguage !== null,
};

export const languageSlice = createSlice({
  name: 'language',
  initialState: initialLanguageState,
  reducers: {
    setLanguage: (state, action: PayloadAction<SupportedLanguage | string>) => {
      if (!isSupportedLanguage(action.payload)) return;
      state.current = action.payload;
      state.chosen = true;
      saveLanguage(action.payload);
    },

    setLanguageFromRegion: (state, action: PayloadAction<string>) => {
      if (state.chosen) return;
      const mapped = REGION_TO_LANGUAGE[(action.payload || '').toUpperCase()];
      if (mapped) {
        state.current = mapped;
      }
    },
  },
});

export const {
  setLanguage,
  setLanguageFromRegion,
} = languageSlice.actions;

export default languageSlice.reducer;
