import { createSlice } from "@reduxjs/toolkit";

const continentsSlice = createSlice({
  name: "continents",
  initialState: {
    items: [],       // full array of continents
    lastUpdated: null,
    loading: true,
    error: null
  },
  reducers: {
    setContinents(state, action) {
      state.items = action.payload;
      state.lastUpdated = Date.now();
      state.loading = false;
    },
    setContinentsError(state, action) {
      state.error = action.payload;
      state.loading = false;
    }
  }
});

export const { setContinents, setContinentsError } = continentsSlice.actions;
export default continentsSlice.reducer;
