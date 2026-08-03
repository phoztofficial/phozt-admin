import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  apiGetMentors,
  apiCreateMentor,
  apiUpdateMentor,
  apiDeleteMentor,
} from "../service/api";

// Fetch mentors
export const fetchMentors = createAsyncThunk(
  "mentors/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiGetMentors();
      return res.data.data || [];
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Save mentor
export const saveMentor = createAsyncThunk(
  "mentors/save",
  async ({ id, payload }, { dispatch, rejectWithValue }) => {
    try {
      if (id) {
        await apiUpdateMentor(id, payload);
      } else {
        await apiCreateMentor(payload);
      }

      // Always reload latest mentors
      dispatch(fetchMentors());

      return true;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Delete mentor
export const removeMentor = createAsyncThunk(
  "mentors/remove",
  async (id, { dispatch, rejectWithValue }) => {
    try {
      await apiDeleteMentor(id);

      // Reload after delete
      dispatch(fetchMentors());

      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const mentorSlice = createSlice({
  name: "mentors",
  initialState: {
    list: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMentors.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(fetchMentors.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })

      .addCase(fetchMentors.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

      .addCase(saveMentor.pending, (state) => {
        state.status = "loading";
      })

      .addCase(saveMentor.fulfilled, (state) => {
        state.status = "succeeded";
      })

      .addCase(saveMentor.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })

      .addCase(removeMentor.pending, (state) => {
        state.status = "loading";
      })

      .addCase(removeMentor.fulfilled, (state) => {
        state.status = "succeeded";
      })

      .addCase(removeMentor.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      });
  },
});

export default mentorSlice.reducer;