import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { adminAuthApi } from '@/admin/api';
import { ADMIN_STORAGE_KEYS, ADMIN_PANEL_ROLES } from '@/admin/constants';
import { adminStorage } from '@/admin/api/client';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const initialState = {
  user: adminStorage.get(ADMIN_STORAGE_KEYS.USER),
  accessToken: adminStorage.get(ADMIN_STORAGE_KEYS.ACCESS_TOKEN),
  refreshToken: adminStorage.get(ADMIN_STORAGE_KEYS.REFRESH_TOKEN),
  isAuthenticated: Boolean(adminStorage.get(ADMIN_STORAGE_KEYS.ACCESS_TOKEN)),
  status: 'idle',
  error: null,
};

const persistAuth = (state, { user, accessToken, refreshToken }) => {
  state.user = user;
  state.accessToken = accessToken;
  state.refreshToken = refreshToken;
  state.isAuthenticated = true;
  state.error = null;
  adminStorage.set(ADMIN_STORAGE_KEYS.USER, user);
  adminStorage.set(ADMIN_STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  if (refreshToken) adminStorage.set(ADMIN_STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
};

export const adminLogin = createAsyncThunk('adminAuth/login', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await adminAuthApi.login(payload);
    const result = data.data;
    if (!ADMIN_PANEL_ROLES.includes(result.user?.role)) {
      return rejectWithValue('Only Super Admin users can access the admin panel');
    }
    return result;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Login failed'));
  }
});

export const adminFetchMe = createAsyncThunk('adminAuth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await adminAuthApi.me();
    return data.data.user;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const adminLogout = createAsyncThunk('adminAuth/logout', async () => {
  try {
    await adminAuthApi.logout();
  } catch {
    // clear local state regardless
  }
});

const adminAuthSlice = createSlice({
  name: 'adminAuth',
  initialState,
  reducers: {
    clearAdminAuth: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.error = null;
      adminStorage.clearAuth();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(adminLogin.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.status = 'succeeded';
        persistAuth(state, action.payload);
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(adminFetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        adminStorage.set(ADMIN_STORAGE_KEYS.USER, action.payload);
      })
      .addCase(adminFetchMe.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        adminStorage.clearAuth();
      })
      .addCase(adminLogout.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        state.status = 'idle';
        adminStorage.clearAuth();
      });
  },
});

export const { clearAdminAuth } = adminAuthSlice.actions;
export default adminAuthSlice.reducer;
