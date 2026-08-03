// [ADMIN] src/redux/slices/servicePageSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../service/api"; // adjust to match your existing slices' import

const BASE = "/pages/service";

export const fetchServicePages = createAsyncThunk(
  "servicePage/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(BASE);
      return res.data.data; // adjust to your API's response shape
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchServicePageBySlug = createAsyncThunk(
  "servicePage/fetchOne",
  async (slug, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(`${BASE}/${slug}`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const saveServicePage = createAsyncThunk(
  "servicePage/save",
  async ({ slug, payload, isNew }, { rejectWithValue }) => {
    try {
      const res = isNew
        ? await axiosInstance.post(BASE, payload)
        : await axiosInstance.put(`${BASE}/${slug}`, payload);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteServicePage = createAsyncThunk(
  "servicePage/delete",
  async (slug, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`${BASE}/${slug}`);
      return slug;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const initialState = {
  list: [],       // all service pages (summary, for the left-hand list)
  active: null,    // full record currently open in the editor
  loading: false,
  saving: false,
  error: null,
};

const servicePageSlice = createSlice({
  name: "servicePage",
  initialState,
  reducers: {
    setActiveServicePage(state, action) {
      state.active = action.payload;
    },
    clearActiveServicePage(state) {
      state.active = null;
    },
    updateActiveField(state, action) {
      // action.payload: { path: ["hero", "heading"], value }
      const { path, value } = action.payload;
      let node = state.active;
      for (let i = 0; i < path.length - 1; i++) node = node[path[i]];
      node[path[path.length - 1]] = value;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServicePages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchServicePages.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchServicePages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchServicePageBySlug.fulfilled, (state, action) => {
        state.active = action.payload;
      })
      .addCase(saveServicePage.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveServicePage.fulfilled, (state, action) => {
        state.saving = false;
        state.active = action.payload;
        const idx = state.list.findIndex((s) => s.slug === action.payload.slug);
        if (idx >= 0) state.list[idx] = action.payload;
        else state.list.push(action.payload);
      })
      .addCase(saveServicePage.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteServicePage.fulfilled, (state, action) => {
        state.list = state.list.filter((s) => s.slug !== action.payload);
        if (state.active?.slug === action.payload) state.active = null;
      });
  },
});

export const { setActiveServicePage, clearActiveServicePage, updateActiveField } =
  servicePageSlice.actions;

export default servicePageSlice.reducer;