import { createSlice } from '@reduxjs/toolkit';

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    sidebarCollapsed: false,
    denseMode: false,
    language: 'en',
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    setDenseMode: (state, action) => {
      state.denseMode = action.payload;
    },
  },
});

export const { toggleSidebar, setLanguage, setDenseMode } = settingsSlice.actions;
export default settingsSlice.reducer;
