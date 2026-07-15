import { createSlice } from '@reduxjs/toolkit';

const loaderSlice = createSlice({
  name: 'loader',
  initialState: {
    global: false,
    requests: 0,
  },
  reducers: {
    showLoader: (state) => {
      state.requests += 1;
      state.global = true;
    },
    hideLoader: (state) => {
      state.requests = Math.max(0, state.requests - 1);
      state.global = state.requests > 0;
    },
    resetLoader: (state) => {
      state.requests = 0;
      state.global = false;
    },
  },
});

export const { showLoader, hideLoader, resetLoader } = loaderSlice.actions;
export default loaderSlice.reducer;
