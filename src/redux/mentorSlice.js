// [ADMIN] /Users/personal/Desktop/Phozt-admin/phozt-admin/src/redux/mentorSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  apiGetMentors,
  apiCreateMentor,
  apiUpdateMentor,
  apiDeleteMentor,
} from "../service/api";

// Get all mentors
export const fetchMentors = createAsyncThunk(
  "mentors/fetchAll",
  async () => {
    const res = await apiGetMentors();
    return res.data.data;
  }
);

// Create / Update mentor
export const saveMentor = createAsyncThunk(
  "mentors/save",
  async ({ id, payload }) => {
    const res = id
      ? await apiUpdateMentor(id, payload)
      : await apiCreateMentor(payload);

    return res.data.data;
  }
);

// Delete mentor
export const removeMentor = createAsyncThunk(
  "mentors/remove",
  async (id) => {
    await apiDeleteMentor(id);
    return id;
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
        state.error = action.error.message;
        console.error("fetchMentors failed:", action.error);
      })

      .addCase(saveMentor.pending, (state) => {
        state.error = null;
      })

      .addCase(saveMentor.fulfilled, (state, action) => {
        const index = state.list.findIndex(
          (m) => m._id === action.payload._id
        );

        if (index !== -1) {
          state.list[index] = action.payload;
        } else {
          state.list.push(action.payload);
        }
      })

      .addCase(saveMentor.rejected, (state, action) => {
        state.error = action.error.message;
        console.error("saveMentor failed:", action.error);
      })

      .addCase(removeMentor.fulfilled, (state, action) => {
        state.list = state.list.filter(
          (m) => m._id !== action.payload
        );
      })

      .addCase(removeMentor.rejected, (state, action) => {
        state.error = action.error.message;
        console.error("removeMentor failed:", action.error);
      });
  },
});

export default mentorSlice.reducer;