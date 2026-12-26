import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import Sidebar from '../../components/Sidebar';
import edit from '../../assets/Icons/edit1.png';
import deletee from '../../assets/Icons/delete1.png';
import AddNewServicePage from '../../pages/PagesManagement/AddNewServicePage';

import {
  fetchAllServicePages,
  deleteServicePage,
  updateServicePageStatus,
  clearServicePagesError,
  clearServicePagesSuccess,
  setFilters,
  clearFilters,
  fetchServicePageById,
  clearCurrentServicePage,
} from '../../redux/servicePageSlice';

import { fetchCities } from '../../redux/citiesSlice';


const ServicePages = () => {

  const dispatch = useDispatch();


  const servicePageState = useSelector(
    (state)=>state.servicepages || state.servicePages || {}
  );


  const {
    servicePages=[],
    loading=false,
    error=null,
    success=false,
    message='',
    pagination={
      currentPage:1,
      totalPages:0,
      totalItems:0,
      itemsPerPage:10,
      hasNextPage:false,
      hasPreviousPage:false
    },
    filters={
      status:'',
      serviceCategory:'',
      location:'',
      search:''
    }

  } = servicePageState;



  const citiesState = useSelector(
    state=>state.cities || {}
  );


  const {
    cities=[],
    loading:citiesLoading=false
  } = citiesState;



  const [searchQuery,setSearchQuery]=useState('');
  const [searchDebounce,setSearchDebounce]=useState('');

  const [hasFetched,setHasFetched]=useState(false);

  const [isModalOpen,setIsModalOpen]=useState(false);

  const [editingServicePageId,setEditingServicePageId]=useState(null);


  // prevent duplicate API calls
  const fetchingRef = useRef(false);



  const fetchServicePages = useCallback(
    async(page=1)=>{

      if(fetchingRef.current) return;


      fetchingRef.current=true;


      const params={
        page,
        limit:10
      };


      if(filters.status)
        params.status=filters.status;

      if(filters.serviceCategory)
        params.serviceCategory=filters.serviceCategory;

      if(filters.location)
        params.location=filters.location;

      if(searchDebounce)
        params.search=searchDebounce;



      console.log(
        "Fetching service pages:",
        params
      );


      try{

        await dispatch(
          fetchAllServicePages(params)
        );


      }
      finally{

        fetchingRef.current=false;

      }


    },

    [
      dispatch,
      filters.status,
      filters.serviceCategory,
      filters.location,
      searchDebounce
    ]

  );




  // initial load ONLY

  useEffect(()=>{


    const loadData=async()=>{


      if(cities.length===0){

        dispatch(fetchCities());

      }


      await fetchServicePages(1);


      setHasFetched(true);


    };


    loadData();


    // eslint-disable-next-line react-hooks/exhaustive-deps

  },[]);





  // search debounce

  useEffect(()=>{


    if(!hasFetched)
      return;


    const timer=setTimeout(()=>{


      setSearchDebounce(searchQuery);


    },500);



    return ()=>clearTimeout(timer);


  },[
    searchQuery,
    hasFetched
  ]);






  // fetch after search change

  useEffect(()=>{


    if(!hasFetched)
      return;


    fetchServicePages(1);


  },[
    searchDebounce

  ]);






  // filters change

  const previousFilters = useRef(filters);



  useEffect(()=>{


    if(!hasFetched)
      return;



    const changed =
      previousFilters.current.status !== filters.status ||
      previousFilters.current.serviceCategory !== filters.serviceCategory ||
      previousFilters.current.location !== filters.location;



    if(changed){


      previousFilters.current=filters;


      fetchServicePages(1);


    }


  },[
    filters,
    hasFetched,
    fetchServicePages
  ]);





  useEffect(()=>{


    if(error){

      toast.error(
        typeof error==="string"
        ?error
        :"Something went wrong"
      );


      dispatch(clearServicePagesError());

    }



    if(success && message){

      toast.success(message);

      dispatch(clearServicePagesSuccess());

    }


  },[
    error,
    success,
    message,
    dispatch
  ]);



  const handleSearch=(e)=>{

    setSearchQuery(e.target.value);

  };



  const handleFilterChange=(type,value)=>{

    dispatch(
      setFilters({
        [type]:value
      })
    );

  };



  const clearAllFilters=()=>{

    dispatch(clearFilters());

    setSearchQuery('');

    setSearchDebounce('');

  };



  const handleEdit=async(page)=>{


    await dispatch(
      fetchServicePageById(page._id)
    );


    setEditingServicePageId(page._id);

    setIsModalOpen(true);


  };



  const handleDelete=async(id)=>{


    if(
      window.confirm(
        "Are you sure you want to delete this service page?"
      )
    ){

      await dispatch(
        deleteServicePage(id)
      );


      fetchServicePages(
        pagination.currentPage
      );

    }


  };



  const handleStatusChange=(id,status)=>{


    const newStatus =
      status==="Published"
      ?"Draft"
      :"Published";



    dispatch(
      updateServicePageStatus({
        servicePageId:id,
        status:newStatus
      })
    )
    .then(()=>{

      fetchServicePages(
        pagination.currentPage
      );

    });


  };
    const handlePageChange = (page)=>{

    fetchServicePages(page);

    window.scrollTo({
      top:0,
      behavior:'smooth'
    });

  };



  const handleModalClose=()=>{

    setIsModalOpen(false);

    setEditingServicePageId(null);

    dispatch(clearCurrentServicePage());

    fetchServicePages(1);

  };



  const formatDate=(date)=>{

    if(!date)
      return "N/A";


    return new Date(date)
      .toLocaleDateString(
        "en-US",
        {
          year:"numeric",
          month:"short",
          day:"numeric"
        }
      );

  };




  const getCityName=(page)=>{


    const locationId =
      page?.basicInfo?.location;



    const city =
      cities.find(
        c=>c._id===locationId
      );


    return city
      ? city.cityName || city.name
      : "N/A";

  };




  return (

<div className="flex min-h-screen bg-gray-50">


<Sidebar />


<div className="flex flex-col min-w-0 md:ml-64 max-md:pt-16 flex-1">


{/* HEADER */}

<div className="bg-white border-b px-6 py-4">


<div className="flex flex-wrap gap-3 justify-between items-center">


<div className="flex items-center border rounded px-3 w-full sm:w-[70%]">

<Search 
size={18}
className="text-gray-400 mr-2"
/>


<input

type="text"

placeholder="Search service pages..."

value={searchQuery}

onChange={handleSearch}

className="w-full py-2 outline-none"

/>


</div>



<div className="flex items-center gap-3">

<span className="font-medium">
Admin
</span>


<div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
A
</div>


</div>


</div>



<h1 className="text-2xl md:text-3xl font-semibold mt-4">

Service Pages According to City and Services

</h1>


</div>





<div className="p-6">



<div className="flex flex-wrap gap-3 justify-between mb-6">


<div>

<h2 className="text-2xl md:text-3xl font-bold">

Service Pages

</h2>


<p className="text-gray-600 text-sm">

{pagination.totalItems} total pages

</p>


</div>





<div className="flex gap-3">


<select

value={filters.status || ""}

onChange={
e=>handleFilterChange(
"status",
e.target.value
)
}

className="border px-3 py-2"

>

<option value="">
All Status
</option>

<option value="Published">
Published
</option>

<option value="Draft">
Draft
</option>

</select>





<select

value={filters.serviceCategory || ""}

onChange={
e=>handleFilterChange(
"serviceCategory",
e.target.value
)
}

className="border px-3 py-2"

>

<option value="">
All Categories
</option>

<option>
Plumbing
</option>

<option>
Electrical
</option>

<option>
Cleaning
</option>

</select>






<select

value={filters.location || ""}

onChange={
e=>handleFilterChange(
"location",
e.target.value
)
}

className="border px-3 py-2"

>

<option value="">
All Locations
</option>


{
cities.map(city=>(

<option
key={city._id}
value={city._id}
>

{city.cityName}

</option>

))
}


</select>





<button

onClick={()=>{
setEditingServicePageId(null);
setIsModalOpen(true);
}}

className="border px-4 py-2"

>

+ Add New Service Page

</button>


</div>


</div>





{
loading &&

<div className="text-center py-10">

Loading...

</div>

}






{
!loading &&

<div className="bg-white shadow rounded">


<table className="w-full max-md:block max-md:overflow-x-auto max-md:whitespace-nowrap border-collapse border">


<thead className="bg-gray-100">


<tr>


<th className="border p-3">
Title
</th>


<th className="border p-3">
Location
</th>


<th className="border p-3">
Slug
</th>


<th className="border p-3">
Status
</th>


<th className="border p-3">
Updated
</th>


<th className="border p-3">
Actions
</th>


</tr>


</thead>



<tbody>


{
servicePages.length===0 ?

<tr>

<td
colSpan="6"
className="text-center p-8"
>

No service pages found

</td>

</tr>


:

servicePages.map(page=>(


<tr key={page._id}>


<td className="border p-4">


<div className="font-medium">

{
page.basicInfo?.pageTitle ||
"Untitled"
}

</div>


</td>





<td className="border p-4">


{
getCityName(page)
}


</td>





<td className="border p-4 text-sm">

{
page.basicInfo?.slugUrl || "/"
}

</td>






<td className="border p-4">


<span
className={

page.basicInfo?.status==="Published"

?

"bg-green-100 text-green-700 px-3 py-1 rounded"

:

"bg-yellow-100 text-yellow-700 px-3 py-1 rounded"

}

>


{
page.basicInfo?.status || "Draft"
}


</span>


<button

onClick={()=>
handleStatusChange(
page._id,
page.basicInfo?.status
)
}

className="ml-3 text-purple-600 text-sm"

>

Toggle

</button>


</td>





<td className="border p-4">

{
formatDate(page.updatedAt)
}

</td>






<td className="border p-4">


<div className="flex gap-3">


<button
onClick={()=>
handleEdit(page)
}
>

<img
src={resolveImageUrl(edit)}
className="w-5"
/>

</button>




<button

onClick={()=>
handleDelete(page._id)
}

>

<img
src={resolveImageUrl(deletee)}
className="w-5"
/>


</button>


</div>


</td>



</tr>


))

}



</tbody>


</table>


</div>

}





{/* PAGINATION */}

{
pagination.totalPages > 1 &&


<div className="flex justify-center gap-3 mt-6">


<button

disabled={
!pagination.hasPreviousPage
}

onClick={()=>
handlePageChange(
pagination.currentPage-1
)
}

className="border px-3 py-1"

>

Prev

</button>




<span className="px-3 py-1">

Page {pagination.currentPage}
/
{pagination.totalPages}

</span>




<button

disabled={
!pagination.hasNextPage
}

onClick={()=>
handlePageChange(
pagination.currentPage+1
)
}

className="border px-3 py-1"

>

Next

</button>


</div>


}



</div>


</div>





{
isModalOpen &&

<AddNewServicePage

onClose={handleModalClose}

editMode={
!!editingServicePageId
}

servicePageId={
editingServicePageId
}

/>

}


</div>


  );


};


export default ServicePages;