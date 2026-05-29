// adminSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  apiAdminLogin,
  apiGetAllVendorGroups,
  apiCreateVendorGroup,
  apiGetVendorsByService,
  apiDeleteVendorGroup,
  apiAddVendorToGroup,
  apiRemoveMemberFromGroup,
  apiAssignLeadToGroup,
  apiAdminForgotPassword,
  apiAdminResetPassword,
  apiAdminVerifyOtp,
} from '../service/api';

// Admin Login
export const adminLogin = createAsyncThunk(
  'admin/login',
  async (loginData, { rejectWithValue }) => {
    try {
      const response = await apiAdminLogin(loginData);
      localStorage.setItem('adminToken', response.data.token);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  },
);

export const adminForgotPassword = createAsyncThunk(
  'admin/forgot-password',
  async ({ email }, { rejectWithValue }) => {
    try {
      const res = await apiAdminForgotPassword({ email });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'OTP failed');
    }
  },
);

export const adminVerifyOtp = createAsyncThunk(
  'admin/verifyOtp',
  async (data, { rejectWithValue }) => {
    try {
      const res = await apiAdminVerifyOtp(data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  },
);

export const adminResetPassword = createAsyncThunk(
  'admin/reset-password',
  async (data, { rejectWithValue }) => {
    try {
      const res = await apiAdminResetPassword(data);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Password reset failed',
      );
    }
  },
);

// Get All Vendor Groups
export const fetchVendorGroups = createAsyncThunk(
  'admin/fetchVendorGroups',
  async (city = '', { rejectWithValue }) => {
    try {
      const response = await apiGetAllVendorGroups(city);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch vendor groups',
      );
    }
  },
);

// Create Vendor Group
export const createVendorGroup = createAsyncThunk(
  'admin/createVendorGroup',
  async (groupData, { rejectWithValue }) => {
    try {
      const response = await apiCreateVendorGroup(groupData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create vendor group',
      );
    }
  },
);

// Get Vendors by Service
// export const fetchVendorsByService = createAsyncThunk(
//   'admin/fetchVendorsByService',
//   async (service, { rejectWithValue }) => {
//     try {
//       const response = await apiGetVendorsByService(service);
//       return response.data;
//     } catch (error) {
//       return rejectWithValue(
//         error.response?.data?.message || 'Failed to fetch vendors',
//       );
//     }
//   },
// );
export const fetchVendorsByService = createAsyncThunk(
  'admin/fetchVendorsByService',
  async ({ service, city }, { rejectWithValue }) => {
    try {
      const res = await apiGetVendorsByService(service, city);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  },
);

// Delete Vendor Group
export const deleteVendorGroup = createAsyncThunk(
  'admin/deleteVendorGroup',
  async (groupId, { rejectWithValue }) => {
    try {
      await apiDeleteVendorGroup(groupId);
      return groupId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete vendor group',
      );
    }
  },
);

// Add Vendor to Group
export const addVendorToGroup = createAsyncThunk(
  'admin/addVendorToGroup',
  async ({ groupId, vendorId }, { rejectWithValue }) => {
    try {
      const response = await apiAddVendorToGroup(groupId, vendorId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to add vendor to group',
      );
    }
  },
);

// Remove Member from Group
export const removeMemberFromGroup = createAsyncThunk(
  'admin/removeMemberFromGroup',
  async ({ groupId, vendorId }, { rejectWithValue }) => {
    try {
      const response = await apiRemoveMemberFromGroup(groupId, vendorId);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to remove vendor from group',
      );
    }
  },
);

// Assign Lead to Group
// export const assignLeadToGroup = createAsyncThunk(
//   'admin/assignLeadToGroup',
//   async ({ leadId, groupId }, { rejectWithValue }) => {
//     try {
//       const response = await apiAssignLeadToGroup({ leadId, groupId });
//       // return leadId and group info
//       return {
//         leadId,
//         group: response.data.group, // make sure backend returns the group object
//         message: response.data.message,
//       };
//     } catch (error) {
//       return rejectWithValue(
//         error.response?.data?.message || 'Failed to assign lead to group',
//       );
//     }
//   },
// );

export const assignLeadToGroup = createAsyncThunk(
  'admin/assignLeadToGroup',
  async ({ leadId, groupId, leadType }, { rejectWithValue }) => {
    try {
      const response = await apiAssignLeadToGroup({
        leadId,
        groupId,
        leadType,
      });
      return {
        leadId,
        leadType,
        group: response.data.group,
        message: response.data.message,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to assign lead to group',
      );
    }
  },
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    isAuthenticated: !!localStorage.getItem('adminToken'),
    token: localStorage.getItem('adminToken') || null,
    loading: false,
    error: null,

    // Vendor Groups State
    vendorGroups: [],
    vendorGroupsLoading: false,
    vendorGroupsError: null,

    // Vendors by Service State
    vendorsByService: [],
    vendorsLoading: false,
    vendorsError: null,

    // Create Group State
    createGroupLoading: false,
    createGroupError: null,

    // Assign Lead State
    assignLeadLoading: false,
    assignLeadError: null,
  },
  reducers: {
    adminLogout: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.error = null;
      state.vendorGroups = [];
      state.vendorsByService = [];
      localStorage.removeItem('adminToken');
    },
    clearError: (state) => {
      state.error = null;
      state.vendorGroupsError = null;
      state.vendorsError = null;
      state.createGroupError = null;
      state.assignLeadError = null;
    },
    clearVendorsList: (state) => {
      state.vendorsByService = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Admin Login
      .addCase(adminLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
        state.token = null;
      })
      .addCase(adminForgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminForgotPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(adminForgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(adminVerifyOtp.pending, (state) => {
        state.loading = true;
      })
      .addCase(adminVerifyOtp.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(adminVerifyOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(adminResetPassword.pending, (state) => {
        state.loading = true;
      })
      .addCase(adminResetPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(adminResetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Vendor Groups
      .addCase(fetchVendorGroups.pending, (state) => {
        state.vendorGroupsLoading = true;
        state.vendorGroupsError = null;
      })
      .addCase(fetchVendorGroups.fulfilled, (state, action) => {
        state.vendorGroupsLoading = false;
        state.vendorGroups = action.payload.groups || [];
        state.vendorGroupsError = null;
      })
      .addCase(fetchVendorGroups.rejected, (state, action) => {
        state.vendorGroupsLoading = false;
        state.vendorGroupsError = action.payload;
        state.vendorGroups = [];
      })

      // Create Vendor Group
      .addCase(createVendorGroup.pending, (state) => {
        state.createGroupLoading = true;
        state.createGroupError = null;
      })
      .addCase(createVendorGroup.fulfilled, (state, action) => {
        state.createGroupLoading = false;
        // Add new group to the list
        state.vendorGroups.unshift(action.payload.group);
        state.createGroupError = null;
      })
      .addCase(createVendorGroup.rejected, (state, action) => {
        state.createGroupLoading = false;
        state.createGroupError = action.payload;
      })

      // Fetch Vendors by Service
      .addCase(fetchVendorsByService.pending, (state) => {
        state.vendorsLoading = true;
        state.vendorsError = null;
      })
      .addCase(fetchVendorsByService.fulfilled, (state, action) => {
        state.vendorsLoading = false;
        state.vendorsByService = action.payload;
        state.vendorsError = null;
      })
      .addCase(fetchVendorsByService.rejected, (state, action) => {
        state.vendorsLoading = false;
        state.vendorsError = action.payload;
        state.vendorsByService = [];
      })

      // Delete Vendor Group
      .addCase(deleteVendorGroup.fulfilled, (state, action) => {
        state.vendorGroups = state.vendorGroups.filter(
          (group) => group._id !== action.payload,
        );
      })

      // Add Vendor to Group
      .addCase(addVendorToGroup.fulfilled, (state, action) => {
        const updatedGroup = action.payload.group;
        const index = state.vendorGroups.findIndex(
          (group) => group._id === updatedGroup._id,
        );
        if (index !== -1) {
          state.vendorGroups[index] = updatedGroup;
        }
      })

      // Remove Member from Group
      .addCase(removeMemberFromGroup.fulfilled, (state, action) => {
        const updatedGroup = action.payload.group;
        const index = state.vendorGroups.findIndex(
          (group) => group._id === updatedGroup._id,
        );
        if (index !== -1) {
          state.vendorGroups[index] = updatedGroup;
        }
      })

      .addCase(assignLeadToGroup.pending, (state) => {
        state.assignLeadLoading = true;
        state.assignLeadError = null;
      })
      // .addCase(assignLeadToGroup.fulfilled, (state) => {
      //   state.assignLeadLoading = false;
      //   state.assignLeadError = null;
      // })
      .addCase(assignLeadToGroup.fulfilled, (state, action) => {
        state.assignLeadLoading = false;
        state.assignLeadError = null;

        const { leadId, group } = action.payload;

        // Find the lead in vendorGroups or leads state if you store them here
        // If you don't store leads in admin slice, we handle it in the component
      })

      .addCase(assignLeadToGroup.rejected, (state, action) => {
        state.assignLeadLoading = false;
        state.assignLeadError = action.payload;
      });
  },
});

export const { adminLogout, clearError, clearVendorsList } = adminSlice.actions;
export default adminSlice.reducer;
