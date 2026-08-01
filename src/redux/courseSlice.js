// [ADMIN] /Users/personal/Desktop/Phozt-admin/phozt-admin/src/redux/courseSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  apiGetCourses,
  apiCreateCourse,
  apiUpdateCourse,
  apiDeleteCourse,
} from "../service/api";

// Get all courses
export const fetchCourses = createAsyncThunk(
  "courses/fetchAll",
  async () => {
    const res = await apiGetCourses();
    return res.data.data;
  }
);

// Create / Update course
export const saveCourse = createAsyncThunk(
  "courses/save",
  async ({ id, payload }) => {
    const res = id
      ? await apiUpdateCourse(id, payload)
      : await apiCreateCourse(payload);

    return res.data.data;
  }
);

// Delete course
export const removeCourse = createAsyncThunk(
  "courses/remove",
  async (id) => {
    await apiDeleteCourse(id);
    return id;
  }
);

const courseSlice = createSlice({
  name: "courses",
  initialState: {
    list: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourses.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })

      .addCase(fetchCourses.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
        console.error("fetchCourses failed:", action.error);
      })

      .addCase(saveCourse.pending, (state) => {
        state.error = null;
      })

      .addCase(saveCourse.fulfilled, (state, action) => {
        const index = state.list.findIndex(
          (c) => c._id === action.payload._id
        );

        if (index !== -1) {
          state.list[index] = action.payload;
        } else {
          state.list.push(action.payload);
        }
      })

      .addCase(saveCourse.rejected, (state, action) => {
        state.error = action.error.message;
        console.error("saveCourse failed:", action.error);
      })

      .addCase(removeCourse.fulfilled, (state, action) => {
        state.list = state.list.filter(
          (c) => c._id !== action.payload
        );
      })

      .addCase(removeCourse.rejected, (state, action) => {
        state.error = action.error.message;
        console.error("removeCourse failed:", action.error);
      });
  },
});

export default courseSlice.reducer;