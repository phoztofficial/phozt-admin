// [ADMIN] phozt-admin/src/redux/subServiceSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../service/api";


// ================= FETCH ALL SUB SERVICES =================
export const fetchAllSubServices = createAsyncThunk(
  "subServices/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/navigation/subservice-get-all");

      return res.data?.data || [];

    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message
      );
    }
  },
  {
    // prevents duplicate API calls
    condition: (_, { getState }) => {
      const { subServices } = getState();

      if (
        subServices.loading ||
        subServices.loaded
      ) {
        return false;
      }

      return true;
    },
  }
);


// ================= CREATE =================
export const createSubService = createAsyncThunk(
  "subServices/create",
  async (formData, { rejectWithValue }) => {
    try {

      const res = await api.post(
        "/navigation/subservice-create",
        formData,
        {
          headers:{
            "Content-Type":"multipart/form-data",
          },
        }
      );


      return res.data?.data;

    } catch(err){

      return rejectWithValue(
        err.response?.data?.message || err.message
      );

    }
  }
);



// ================= UPDATE =================
export const updateSubService = createAsyncThunk(
  "subServices/update",
  async(
    {id, formData},
    {rejectWithValue}
  )=>{

    try{

      const res = await api.put(
        `/navigation/subservice-update/${id}`,
        formData,
        {
          headers:{
            "Content-Type":"multipart/form-data",
          },
        }
      );


      return res.data?.data;


    }catch(err){

      return rejectWithValue(
        err.response?.data?.message || err.message
      );

    }

  }
);



// ================= DELETE =================
export const deleteSubService = createAsyncThunk(
  "subServices/delete",
  async(
    id,
    {rejectWithValue}
  )=>{

    try{

      await api.delete(
        `/navigation/subservice-delete/${id}`
      );

      return id;


    }catch(err){

      return rejectWithValue(
        err.response?.data?.message || err.message
      );

    }

  }
);




// ================= SLICE =================

const subServiceSlice = createSlice({

  name:"subServices",

  initialState:{

    subServices:[],

    loading:false,

    loaded:false,

    error:null,

    success:false,

    message:"",

  },


  reducers:{


    clearSubServiceError:(state)=>{
      state.error=null;
    },


    clearSubServiceSuccess:(state)=>{
      state.success=false;
      state.message="";
    },


    resetSubServices:(state)=>{
      state.subServices=[];
      state.loaded=false;
    }

  },


  extraReducers:(builder)=>{


    builder


    // FETCH

    .addCase(fetchAllSubServices.pending,(state)=>{

      state.loading=true;
      state.error=null;

    })


    .addCase(fetchAllSubServices.fulfilled,(state,action)=>{

      state.loading=false;

      state.loaded=true;

      state.subServices =
        Array.isArray(action.payload)
        ? action.payload
        : [];

    })


    .addCase(fetchAllSubServices.rejected,(state,action)=>{

      state.loading=false;

      state.error=action.payload;

    })




    // CREATE

    .addCase(createSubService.pending,(state)=>{

      state.loading=true;
      state.error=null;

    })


    .addCase(createSubService.fulfilled,(state,action)=>{

      state.loading=false;

      if(action.payload){

        state.subServices.unshift(
          action.payload
        );

      }


      state.success=true;

      state.message=
        "Sub-service added successfully";

    })


    .addCase(createSubService.rejected,(state,action)=>{

      state.loading=false;

      state.error=action.payload;

    })




    // UPDATE

    .addCase(updateSubService.pending,(state)=>{

      state.loading=true;
      state.error=null;

    })


    .addCase(updateSubService.fulfilled,(state,action)=>{

      state.loading=false;

      const index =
        state.subServices.findIndex(
          item=>item._id===action.payload?._id
        );


      if(index!==-1){

        state.subServices[index]=action.payload;

      }


      state.success=true;

      state.message=
        "Sub-service updated successfully";


    })


    .addCase(updateSubService.rejected,(state,action)=>{

      state.loading=false;

      state.error=action.payload;

    })




    // DELETE

    .addCase(deleteSubService.pending,(state)=>{

      state.loading=true;
      state.error=null;

    })


    .addCase(deleteSubService.fulfilled,(state,action)=>{

      state.loading=false;

      state.subServices =
        state.subServices.filter(
          item=>item._id!==action.payload
        );


      state.success=true;

      state.message=
        "Sub-service deleted successfully";


    })


    .addCase(deleteSubService.rejected,(state,action)=>{

      state.loading=false;

      state.error=action.payload;

    });



  }

});



export const {
  clearSubServiceError,
  clearSubServiceSuccess,
  resetSubServices
}=subServiceSlice.actions;

 
export default subServiceSlice.reducer;