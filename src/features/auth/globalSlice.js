import { createSlice } from "@reduxjs/toolkit";

const globalSlice = createSlice({
    name: "global",
    initialState: {
        global: null,
        loading: false,
        error: null
    },
    reducers: {
        setGlobalData(state, action) {
            console.log("globalSlice called, dispatching")
            state.global = action.payload;
        },
        setGlobalLoading(state, action) {
            state.loading = action.payload;
        },
        setGlobalError(state, action) {
            state.error = action.payload;
        }
    }
});

export const { setGlobalData, setGlobalLoading, setGlobalError } = globalSlice.actions;
export default globalSlice.reducer;
