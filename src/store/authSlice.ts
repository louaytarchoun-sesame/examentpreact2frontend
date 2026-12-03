import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Role } from '../models/Role'
import type { User } from '../models/User'

export type AuthUser = Omit<User, 'password'> & { role: Role | string }

interface AuthState {
  user: AuthUser | null
  initialized: boolean
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated'
  error: string | null
}

const initialState: AuthState = {
  user: null,
  initialized: false,
  status: 'idle',
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStarted(state) {
      state.status = 'loading'
      state.error = null
    },
    authInitialized(state, action: PayloadAction<AuthUser | null>) {
      if (state.initialized) return
      state.user = action.payload
      state.initialized = true
      state.status = action.payload ? 'authenticated' : 'idle'
      state.error = null
    },
    loginSucceeded(state, action: PayloadAction<{ user: AuthUser }>) {
      state.user = action.payload.user
      state.initialized = true
      state.status = 'authenticated'
      state.error = null
    },
    userUpdated(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload
      state.status = 'authenticated'
      state.error = null
    },
    loginFailed(state, action: PayloadAction<string>) {
      state.status = state.user ? 'authenticated' : 'unauthenticated'
      state.initialized = true
      state.error = action.payload
    },
    loggedOut(state) {
      state.user = null
      state.initialized = true
      state.status = 'idle'
      state.error = null
    },
  },
})

export const { authInitialized, loginStarted, loginSucceeded, userUpdated, loginFailed, loggedOut } = authSlice.actions
export default authSlice.reducer