import { createSlice } from "@reduxjs/toolkit";

const watchlistSlice = createSlice({
  name: "watchlist",
  initialState: {
    items: {} // Stores by country-name → object
  },
  reducers: {
    addOrUpdateCountry(state, action) {
      // payload = { country: "Colombia", data: {...full json...} }
      const { country, data } = action.payload;
      state.items[country] = data; 
    },

    removeCountry(state, action) {
      const country = action.payload;
      delete state.items[country];
    },

    clearWatchlist(state) {
      state.items = {};
    }
  }
});

export const {
  addOrUpdateCountry,
  removeCountry,
  clearWatchlist
} = watchlistSlice.actions;

export default watchlistSlice.reducer;
