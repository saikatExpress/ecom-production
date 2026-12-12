import { createAsyncThunk } from "@reduxjs/toolkit";
import { getDatas } from "../../services/request";

export const fetchAllSettings = createAsyncThunk(
    "setting/fetchAll",
    async (_, thunkAPI) => {
        try {
            const authState = thunkAPI.getState()?.auth;
            const isAuthenticated = Boolean(authState?.isAuthenticated);
            const permissions = Array.isArray(authState?.permissions) ? authState.permissions : [];
            const canReadAdminSettings = isAuthenticated && permissions.includes("setting_read");
            const endpoint = canReadAdminSettings ? "/admin/setting" : "/settings";

            try {
                return await getDatas(endpoint);
            } catch (primaryError) {
                if (canReadAdminSettings) {
                    return await getDatas("/settings");
                }
                throw primaryError;
            }
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data ?? {
                    success: false,
                    message: "Failed to fetch settings",
                }
            );
        }
    }
);
