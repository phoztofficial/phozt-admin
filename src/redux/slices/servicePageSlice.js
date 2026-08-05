// [ADMIN] /Users/personal/Desktop/Phozt-admin/phozt-admin/src/redux/slices/servicePageSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  apiCreateServicePage,
  apiGetAllServicePages,
  apiGetServicePageById,
  apiUpdateServicePage,
  apiDeleteServicePage,
} from "../../service/api"; // uses the real, already-working endpoints

export const fetchServicePages = createAsyncThunk(
  "servicePage/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiGetAllServicePages();
      // apiGetAllServicePages -> GET /pages/service/all
      // response shape: { success, data: { servicePages, pagination, ... } }
      return res.data?.data?.servicePages || [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchServicePageById = createAsyncThunk(
  "servicePage/fetchOne",
  async (id, { rejectWithValue }) => {
    try {
      const res = await apiGetServicePageById(id);
      // GET /pages/service/:servicePageId -> { success, data: <full doc> }
      return res.data?.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const saveServicePage = createAsyncThunk(
  "servicePage/save",
  async ({ id, payload, isNew, bannerImageFile }, { rejectWithValue }) => {
    try {
      // Backend expects multipart/form-data with a single `data` field
      // holding the JSON payload, plus optional file fields (e.g. bannerImage).
      const formData = new FormData();
      formData.append("data", JSON.stringify(payload));
      if (bannerImageFile) {
        formData.append("bannerImage", bannerImageFile);
      }

      const res = isNew
        ? await apiCreateServicePage(formData) // POST /pages/service/create
        : await apiUpdateServicePage(id, formData); // PUT /pages/service/:id

      return res.data?.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteServicePage = createAsyncThunk(
  "servicePage/delete",
  async (id, { rejectWithValue }) => {
    try {
      await apiDeleteServicePage(id); // DELETE /pages/service/:id
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const initialState = {
  list: [], // summary docs (has _id + basicInfo), for the left-hand list
  active: null, // full record currently open in the editor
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
      .addCase(fetchServicePageById.fulfilled, (state, action) => {
        state.active = action.payload;
      })
      .addCase(saveServicePage.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveServicePage.fulfilled, (state, action) => {
        state.saving = false;
        state.active = action.payload;
        const idx = state.list.findIndex((s) => s._id === action.payload._id);
        if (idx >= 0) state.list[idx] = action.payload;
        else state.list.push(action.payload);
      })
      .addCase(saveServicePage.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteServicePage.fulfilled, (state, action) => {
        state.list = state.list.filter((s) => s._id !== action.payload);
        if (state.active?._id === action.payload) state.active = null;
      });
  },
});

export const { setActiveServicePage, clearActiveServicePage, updateActiveField } =
  servicePageSlice.actions;

export default servicePageSlice.reducer;