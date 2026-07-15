import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authApi from '@/api/auth.api';
import { STORAGE_KEYS } from '@/constants';
import { storage } from '@/utils/storage';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const initialState = {
  user: storage.get(STORAGE_KEYS.USER),
  accessToken: storage.get(STORAGE_KEYS.ACCESS_TOKEN),
  refreshToken: storage.get(STORAGE_KEYS.REFRESH_TOKEN),
  isAuthenticated: Boolean(storage.get(STORAGE_KEYS.ACCESS_TOKEN)),
  status: 'idle',
  error: null,
};

export const login = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await authApi.login(payload);
    return data.data;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Login failed'));
  }
});

export const register = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await authApi.register(payload);
    return data.data;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Registration failed'));
  }
});

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await authApi.me();
    return data.data.user;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await authApi.logout();
  } catch {
    // clear local state regardless
  }
});

const persistAuth = (state, { user, accessToken, refreshToken }) => {
  state.user = user;
  state.accessToken = accessToken;
  state.refreshToken = refreshToken;
  state.isAuthenticated = true;
  state.error = null;
  storage.set(STORAGE_KEYS.USER, user);
  storage.set(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  if (refreshToken) storage.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      persistAuth(state, action.payload);
    },
    clearAuth: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.error = null;
      storage.clearAuth();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        persistAuth(state, action.payload);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'succeeded';
        persistAuth(state, action.payload);
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        storage.set(STORAGE_KEYS.USER, action.payload);
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        state.status = 'idle';
        storage.clearAuth();
      });
  },
});

export const { setCredentials, clearAuth } = authSlice.actions;
export default authSlice.reducer;
