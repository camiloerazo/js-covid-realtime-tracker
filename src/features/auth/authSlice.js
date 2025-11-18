import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  name: null,
  email: null,
  token: null,
  loggedIn: false
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action) {
      state.email = action.payload.email || null;
      state.name = action.payload.name || null;
      state.token = action.payload.token || null;
      state.loggedIn = true;
    },
    logout(state) {
      state.name = null;
      state.email = null;
      state.loggedIn = false;
      state.token = null;
    }
  }
});

export const { setUser, logout } = authSlice.actions;

// THIS is the reducer Vite expects
export default authSlice.reducer;
