import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./features/auth/authSlice.js";
import globalReducer from "./features/auth/globalSlice.js"
import watchlistReducer from "./features/auth/watchlistSlice.js";
import continentsReducer from "./features/auth/continentsSlice.js";

const persisted = JSON.parse(localStorage.getItem("reduxState") || "{}");

const store = configureStore({
  reducer: {
    auth: authReducer,
    global: globalReducer,
    watchlist: watchlistReducer,
    continents: continentsReducer
  },
  preloadedState: persisted
});

export default store;
