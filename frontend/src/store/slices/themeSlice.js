import { createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, THEMES } from '@/constants';
import { storage } from '@/utils/storage';

const getInitialTheme = () => {
  const saved = storage.get(STORAGE_KEYS.THEME);
  if (saved === THEMES.LIGHT || saved === THEMES.DARK) return saved;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return THEMES.DARK;
  }
  return THEMES.LIGHT;
};

const themeSlice = createSlice({
  name: 'theme',
  initialState: {
    mode: getInitialTheme(),
  },
  reducers: {
    setTheme: (state, action) => {
      state.mode = action.payload;
      storage.set(STORAGE_KEYS.THEME, action.payload);
      document.documentElement.setAttribute('data-theme', action.payload);
    },
    toggleTheme: (state) => {
      const next = state.mode === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT;
      state.mode = next;
      storage.set(STORAGE_KEYS.THEME, next);
      document.documentElement.setAttribute('data-theme', next);
    },
  },
});

export const { setTheme, toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
