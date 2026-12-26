import { resolveImageUrl } from "../../utils/imageUrl";
// import React, { useState, useEffect } from 'react';
// import { Search, Users, Phone, Mail, Building } from 'lucide-react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import Sidebar from '../../components/Sidebar';
// import user from '../../assets/Icons/user.png';
// import photography from '../../assets/Icons/photography.png';
// import profile from '../../assets/Icons/profile.png';
// import edit1 from '../../assets/Icons/edit1.png';
// import exportt from '../../assets/Icons/export.png';
// import EditCategoryDetails from '../../pages/Vendors/EditCategoryDeatails';
// import { fetchVendorGroups } from '../../redux/adminSlice';
// import { apiGetAllCities } from '../../service/api';

// const CategoryDetail = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const dispatch = useDispatch();

//   const { vendorGroups, vendorGroupsLoading, vendorGroupsError } = useSelector(
//     (state) => state.admin,
//   );

//   // Get service and city from navigation state or use defaults
//   const { service: routeService, city: routeCity } = location.state || {};

//   const [selectedCity, setSelectedCity] = useState(routeCity || '');
//   const [selectedService, setSelectedService] = useState(
//     routeService || 'Photography',
//   );
//   const [isEditModalOpen, setIsEditModalOpen] = useState(false);
//   const [selectedVendor, setSelectedVendor] = useState(null);
//   const [cities, setCities] = useState([]);

//   const services = ['Photography', 'Decoration', 'Makeup', 'Catering'];
//   //   const cities = ['All', 'Bengaluru', 'Mumbai', 'Delhi', 'Pune', 'Hyderabad'];

//   // Filter vendor groups based on selected service and city
//   const filteredGroups = vendorGroups.filter((group) => {
//     const serviceMatch = group.mainService === selectedService;
//     const cityMatch =
//       !selectedCity || selectedCity === 'All' || group.city === selectedCity;
//     return serviceMatch && cityMatch;
//   });

//   // Extract all vendors from filtered groups
//   // const allVendors = filteredGroups.flatMap(
//   //   (group) =>
//   //     group.members?.map((member) => ({
//   //       ...member,
//   //       groupName: group.groupName,
//   //       groupId: group._id,
//   //       city: group.city,
//   //     })) || [],
//   // );
//   const allVendors = filteredGroups.flatMap(
//     (group) =>
//       group.members?.map((member) => ({
//         ...member,
//         groupId: group._id,
//         groupName: group.groupName,
//         city: group.city,
//         groupData: group,
//       })) || [],
//   );

//   // const handleVendorStatusUpdate = (vendorId, newStatus) => {
//   //   // Update vendor status locally (no refetch needed)
//   //   const updatedGroups = vendorGroups.map((group) => ({
//   //     ...group,
//   //     members: group.members.map((member) =>
//   //       member._id === vendorId ? { ...member, status: newStatus } : member,
//   //     ),
//   //   }));

//   //   dispatch({
//   //     type: 'admin/setVendorGroups',
//   //     payload: updatedGroups,
//   //   });
//   // };

//   // Calculate statistics
//   const handleVendorStatusUpdate = (vendorId, newStatus) => {
//     console.log('[STATUS UPDATE] vendorId:', vendorId);
//     console.log('[STATUS UPDATE] newStatus:', newStatus);

//     // 1️⃣ Update Redux vendorGroups
//     const updatedGroups = vendorGroups.map((group) => ({
//       ...group,
//       members: group.members.map((member) =>
//         member._id === vendorId ? { ...member, status: newStatus } : member,
//       ),
//     }));

//     dispatch({
//       type: 'admin/setVendorGroups',
//       payload: updatedGroups,
//     });

//     // 2️⃣ 🔥 UPDATE MODAL STATE (THIS WAS MISSING)
//     setSelectedVendor((prev) => {
//       if (!prev) return prev;

//       if (prev._id === vendorId) {
//         console.log('[MODAL] Updating selectedVendor status');
//         return { ...prev, status: newStatus };
//       }

//       return prev;
//     });
//   };

//   const totalVendors = allVendors.length;
//   const totalGroups = filteredGroups.length;
//   const uniqueCities = [...new Set(filteredGroups.map((group) => group.city))];

//   // Service cards with dynamic data
//   const serviceCards = [
//     {
//       id: 1,
//       title: `Total ${selectedService} Vendors`,
//       count: totalVendors,
//       image: photography,
//     },
//     {
//       id: 2,
//       title: `${selectedService} Vendor Groups`,
//       count: totalGroups,
//       image: user,
//       description: 'Active vendor groups in selected location',
//     },
//     {
//       id: 3,
//       title: 'Cities Coverage',
//       count: uniqueCities.length,
//       image: user,
//       description: 'Number of cities with vendor groups',
//     },
//     {
//       id: 4,
//       title: 'Active Groups',
//       count: filteredGroups.filter((group) => group.members?.length > 0).length,
//       image: photography,
//       description: 'Groups with active vendors',
//     },
//   ];

//   const getStatusStyle = (status) => {
//     return 'text-black bg-gray-50 border border-black-300';
//   };

//   const handleEditClick = (vendor) => {
//     setSelectedVendor(vendor);
//     setIsEditModalOpen(true);
//   };

//   const handleProfileClick = (vendor) => {
//     navigate('/category-portfolio', { state: { vendor } });
//   };

//   const handleCityChange = (city) => {
//     setSelectedCity(city);
//   };

//   const handleServiceChange = (service) => {
//     setSelectedService(service);
//   };

//   const handleExportReport = () => {
//     // Implement export functionality
//     console.log('Exporting report for:', {
//       selectedService,
//       selectedCity,
//       vendors: allVendors,
//     });
//   };

//   const handleAddVendor = () => {
//     navigate('/create-vendor-group', {
//       state: {
//         prefillService: selectedService,
//         prefillCity: selectedCity !== 'All' ? selectedCity : '',
//       },
//     });
//   };
//   useEffect(() => {
//     const fetchCities = async () => {
//       try {
//         const res = await apiGetAllCities();
//         setCities(res?.data?.data || []);
//       } catch (err) {
//         console.error('Failed to fetch cities', err);
//       }
//     };

//     fetchCities();
//   }, []);

//   useEffect(() => {
//     // Fetch vendor groups when component mounts or filters change
//     dispatch(fetchVendorGroups(selectedCity !== 'All' ? selectedCity : ''));
//   }, [dispatch, selectedCity]);

//   return (
//     <div className="flex h-screen bg-gray-50">
//       <Sidebar />

//       {/* Main Content */}
//       <div className="flex-1 flex min-w-0 md:ml-64 max-md:pt-16 flex-col">
//         {/* Header */}
//         <div className="bg-white border-b border-black px-6 py-4 flex justify-between items-start flex-shrink-0">
//           <div className="flex-1 flex flex-col gap-2">
//             <div className="flex flex-wrap gap-2 justify-between items-center mt-2 w-full">
//               <div className="flex items-center border border-black px-2 w-full sm:w-[70%]">
//                 <Search size={18} className="text-black mr-2" />
//                 <input
//                   type="text"
//                   placeholder="Search vendors by name, business, or email..."
//                   className="py-2 text-sm w-full outline-none"
//                 />
//               </div>
//               <div className="flex items-center gap-3 ml-4">
//                 <span className="text-black font-medium">Alex</span>
//                 <div className="w-10 h-10 bg-gray-300 flex items-center rounded-full justify-center text-white font-semibold">
//                   A
//                 </div>
//               </div>
//             </div>
//             <h1 className="text-2xl md:text-[36px] font-semibold text-black">
//               {selectedService} Lead Management
//             </h1>
//             <p className="text-[18px] font-normal text-gray-700">
//               Manage {selectedService.toLowerCase()} vendors and lead
//               distribution
//             </p>
//           </div>
//         </div>

//         {/* Content Area */}
//         <div className="flex-1 overflow-auto p-3 md:p-6">
//           <div className="max-w-7xl mx-auto">
//             {/* Filters Row */}
//             <div className="mb-6 flex flex-col md:flex-row md:items-end gap-3 md:gap-6">
//               {/* Service Filter */}
//               <div className="flex-1">
//                 <label className="block text-sm font-medium text-black mb-2">
//                   Service Category
//                 </label>
//                 <select
//                   value={selectedService}
//                   onChange={(e) => handleServiceChange(e.target.value)}
//                   className="w-full px-4 py-2 border border-black outline-none bg-white"
//                 >
//                   {services.map((service, idx) => (
//                     <option key={idx} value={service}>
//                       {service}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* City Filter */}
//               <div className="flex-1">
//                 <label className="block text-sm font-medium text-black mb-2">
//                   Filter by City
//                 </label>
//                 <div className="flex items-center gap-2">
//                   <Search size={18} className="text-gray-400" />
//                   {/* <select
//                     value={selectedCity}
//                     onChange={(e) => handleCityChange(e.target.value)}
//                     className="w-full px-4 py-2 border border-black outline-none bg-white"
//                   >
//                     {cities.map((city, idx) => (
//                       <option key={idx} value={city}>
//                         {city}
//                       </option>
//                     ))}
//                   </select> */}
//                   <select
//                     value={selectedCity}
//                     onChange={(e) => handleCityChange(e.target.value)}
//                     className="w-full px-4 py-2 border border-black outline-none bg-white"
//                   >
//                     <option value="All">All</option>

//                     {cities.map((city) => (
//                       <option key={city._id} value={city.cityName}>
//                         {city.cityName}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               </div>

//               {/* Action Buttons */}
//               <div className="flex items-center gap-3">
//                 <button
//                   onClick={handleExportReport}
//                   className="flex items-center gap-2 px-4 py-2 border border-black bg-white hover:bg-gray-100 text-sm font-medium"
//                 >
//                   <img src={resolveImageUrl(exportt)} alt="export" className="w-4 h-4" />
//                   Export Report
//                 </button>
//                 <button
//                   onClick={handleAddVendor}
//                   className="px-4 py-2 border border-black bg-white text-black hover:bg-gray-100 text-sm font-medium"
//                 >
//                   + Add Vendor to Group
//                 </button>
//               </div>
//             </div>

//             {/* Loading State */}
//             {vendorGroupsLoading && (
//               <div className="flex justify-center items-center py-8">
//                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//                 <span className="ml-3 text-gray-600">
//                   Loading vendor data...
//                 </span>
//               </div>
//             )}

//             {/* Error State */}
//             {vendorGroupsError && (
//               <div className="mb-4 p-3 bg-red-100 text-red-800 rounded-lg">
//                 Error loading vendor groups: {vendorGroupsError}
//               </div>
//             )}

//             {/* Service Cards */}
//             {!vendorGroupsLoading && (
//               <>
//                 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
//                   {serviceCards.map((card) => (
//                     <div
//                       key={card.id}
//                       className="border border-black p-4 relative bg-white flex flex-col"
//                     >
//                       <div className="w-6 h-6 mb-3 flex items-center justify-center">
//                         <img
//                           src={resolveImageUrl(card.image)}
//                           alt="icon"
//                           className="w-5 h-5 object-contain"
//                         />
//                       </div>
//                       <h3 className="text-sm font-medium text-black mb-2 min-h-10">
//                         {card.title}
//                       </h3>
//                       {card.description && (
//                         <p className="text-xs text-black mb-3">
//                           {card.description}
//                         </p>
//                       )}
//                       <div className="flex items-center justify-between mt-auto pt-3">
//                         <span className="text-sm text-black font-semibold">
//                           {card.count} {card.count === 1 ? 'Item' : 'Items'}
//                         </span>
//                         <button className="px-3 py-1 text-xs border border-black hover:bg-gray-50">
//                           View More
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 {/* Vendors Table */}
//                 <div className="bg-white border border-black">
//                   <div className="px-6 py-4 border-b border-black flex justify-between items-center">
//                     <h2 className="text-xl font-semibold text-black">
//                       {selectedService} Vendors ({totalVendors})
//                     </h2>
//                     <span className="text-sm text-gray-600">
//                       Showing vendors from {totalGroups} groups
//                       {selectedCity &&
//                         selectedCity !== 'All' &&
//                         ` in ${selectedCity}`}
//                     </span>
//                   </div>

//                   <div className="overflow-x-auto">
//                     <table className="w-full border-collapse whitespace-nowrap border border-black">
//                       <thead className="bg-gray-100">
//                         <tr>
//                           <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
//                             Vendor Details
//                           </th>
//                           <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
//                             Business Info
//                           </th>
//                           <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
//                             Group & Location
//                           </th>
//                           <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
//                             Contact
//                           </th>
//                           <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
//                             Status
//                           </th>
//                           <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
//                             Action
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {allVendors.length === 0 ? (
//                           <tr>
//                             <td
//                               colSpan="6"
//                               className="border border-black px-6 py-8 text-center text-gray-500"
//                             >
//                               <Users
//                                 size={48}
//                                 className="mx-auto mb-3 text-gray-400"
//                               />
//                               <p className="text-lg font-medium">
//                                 No vendors found
//                               </p>
//                               <p className="text-sm mt-1">
//                                 {selectedCity && selectedCity !== 'All'
//                                   ? `No ${selectedService.toLowerCase()} vendors found in ${selectedCity}`
//                                   : `No ${selectedService.toLowerCase()} vendors found`}
//                               </p>
//                             </td>
//                           </tr>
//                         ) : (
//                           allVendors.map((vendor, idx) => (
//                             <tr
//                               key={`${vendor._id}-${idx}`}
//                               className="hover:bg-gray-50"
//                             >
//                               <td className="border border-black px-6 py-4">
//                                 <div className="flex items-center gap-3">
//                                   <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
//                                     <Users
//                                       size={16}
//                                       className="text-blue-600"
//                                     />
//                                   </div>
//                                   <div>
//                                     <div className="text-sm font-medium text-black">
//                                       {vendor.contactPersonName || 'No Name'}
//                                     </div>
//                                     <div className="text-xs text-gray-500">
//                                       {vendor.email}
//                                     </div>
//                                   </div>
//                                 </div>
//                               </td>
//                               <td className="border border-black px-6 py-4">
//                                 <div className="flex items-center gap-2 text-sm text-black">
//                                   <Building size={14} />
//                                   {vendor.businessName || 'No Business Name'}
//                                 </div>
//                               </td>
//                               <td className="border border-black px-6 py-4">
//                                 <div className="text-sm text-black">
//                                   <div className="font-medium">
//                                     {vendor.groupName}
//                                   </div>
//                                   <div className="text-xs text-gray-500">
//                                     {vendor.city}
//                                   </div>
//                                 </div>
//                               </td>
//                               <td className="border border-black px-6 py-4">
//                                 <div className="flex items-center gap-2 text-sm text-black">
//                                   <Phone size={14} />
//                                   {vendor.mobile || 'No Phone'}
//                                 </div>
//                               </td>
//                               <td className="border border-black px-6 py-4">
//                                 <span
//                                   className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
//                                     vendor.status === 'paused'
//                                       ? 'bg-red-100 text-red-700'
//                                       : 'bg-green-100 text-green-700'
//                                   }`}
//                                 >
//                                   {vendor.status === 'paused'
//                                     ? 'Paused'
//                                     : 'Active'}
//                                 </span>
//                               </td>

//                               <td className="border border-black px-6 py-4">
//                                 <div className="flex items-center gap-2">
//                                   <button
//                                     onClick={() => handleEditClick(vendor)}
//                                     className="p-1 hover:bg-gray-100 rounded"
//                                     title="Edit Vendor"
//                                   >
//                                     <img
//                                       src={resolveImageUrl(edit1)}
//                                       alt="Edit"
//                                       className="w-4 h-4 object-contain"
//                                     />
//                                   </button>
//                                   <button
//                                     onClick={() => handleProfileClick(vendor)}
//                                     className="p-1 hover:bg-gray-100 rounded"
//                                     title="View Profile"
//                                   >
//                                     <img
//                                       src={resolveImageUrl(profile)}
//                                       alt="Profile"
//                                       className="w-4 h-4 object-contain"
//                                     />
//                                   </button>
//                                 </div>
//                               </td>
//                             </tr>
//                           ))
//                         )}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               </>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Modal */}
//       <EditCategoryDetails
//         key={selectedVendor?._id + selectedVendor?.status}
//         isOpen={isEditModalOpen}
//         onClose={() => setIsEditModalOpen(false)}
//         vendorData={selectedVendor}
//         onStatusChange={handleVendorStatusUpdate}
//       />
//     </div>
//   );
// };

// export default CategoryDetail;

import React, { useState, useEffect } from 'react';
import { Search, Users, Phone, Mail, Building } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from '../../components/Sidebar';
import user from '../../assets/Icons/user.png';
import photography from '../../assets/Icons/photography.png';
import profile from '../../assets/Icons/profile.png';
import edit1 from '../../assets/Icons/edit1.png';
import exportt from '../../assets/Icons/export.png';
import EditCategoryDetails from '../../pages/Vendors/EditCategoryDeatails';
import { fetchVendorGroups } from '../../redux/adminSlice';
import { apiGetAllCities } from '../../service/api';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const CategoryDetail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { vendorGroups, vendorGroupsLoading, vendorGroupsError } = useSelector(
    (state) => state.admin,
  );
  const { service: routeService, city: routeCity } = location.state || {};

  const [selectedCity, setSelectedCity] = useState(routeCity || '');
  const [selectedService, setSelectedService] = useState(
    routeService || 'Photography',
  );
  const [cities, setCities] = useState([]);
  const services = ['Photography', 'Decoration', 'Makeup', 'Catering'];
  const filteredGroups = vendorGroups.filter((group) => {
    const serviceMatch = group.mainService === selectedService;
    const cityMatch =
      !selectedCity || selectedCity === 'All' || group.city === selectedCity;
    return serviceMatch && cityMatch;
  });

  // Extract all vendors from filtered groups
  // const allVendors = filteredGroups.flatMap(
  //   (group) =>
  //     group.members?.map((member) => ({
  //       ...member,
  //       groupName: group.groupName,
  //       groupId: group._id,
  //       city: group.city,
  //     })) || [],
  // );
  const allVendors = filteredGroups.flatMap(
    (group) =>
      group.members?.map((member) => ({
        ...member,
        groupId: group._id,
        groupName: group.groupName,
        city: group.city,
        groupData: group,
      })) || [],
  );

  // const handleVendorStatusUpdate = (vendorId, newStatus) => {
  //   // Update vendor status locally (no refetch needed)
  //   const updatedGroups = vendorGroups.map((group) => ({
  //     ...group,
  //     members: group.members.map((member) =>
  //       member._id === vendorId ? { ...member, status: newStatus } : member,
  //     ),
  //   }));

  //   dispatch({
  //     type: 'admin/setVendorGroups',
  //     payload: updatedGroups,
  //   });
  // };

  const handleVendorStatusUpdate = (vendorId, newStatus) => {
    console.log('[STATUS UPDATE] vendorId:', vendorId);
    console.log('[STATUS UPDATE] newStatus:', newStatus);

    const updatedGroups = vendorGroups.map((group) => ({
      ...group,
      members: group.members.map((member) =>
        member._id === vendorId ? { ...member, status: newStatus } : member,
      ),
    }));

    dispatch({
      type: 'admin/setVendorGroups',
      payload: updatedGroups,
    });

    setSelectedVendor((prev) => {
      if (!prev) return prev;

      if (prev._id === vendorId) {
        console.log('[MODAL] Updating selectedVendor status');
        return { ...prev, status: newStatus };
      }

      return prev;
    });
  };

  const totalVendors = allVendors.length;
  const totalGroups = filteredGroups.length;
  const uniqueCities = [...new Set(filteredGroups.map((group) => group.city))];

  const serviceCards = [
    {
      id: 1,
      title: `Total ${selectedService} Vendors`,
      count: totalVendors,
      image: photography,
    },
    {
      id: 2,
      title: `${selectedService} Vendor Groups`,
      count: totalGroups,
      image: user,
      description: 'Active vendor groups in selected location',
    },
    {
      id: 3,
      title: 'Cities Coverage',
      count: uniqueCities.length,
      image: user,
      description: 'Number of cities with vendor groups',
    },
    {
      id: 4,
      title: 'Active Groups',
      count: filteredGroups.filter((group) => group.members?.length > 0).length,
      image: photography,
      description: 'Groups with active vendors',
    },
  ];

  const getStatusStyle = (status) => {
    return 'text-black bg-gray-50 border border-black-300';
  };

  const handleEditClick = (vendor) => {
    navigate(`/edit-vendor/${vendor._id}`, {
      state: { vendor },
    });
  };

  const handleProfileClick = (vendor) => {
    navigate('/category-portfolio', { state: { vendor } });
  };

  const handleCityChange = (city) => {
    setSelectedCity(city);
  };

  const handleServiceChange = (service) => {
    setSelectedService(service);
  };

  // const handleExportReport = () => {
  //   console.log('Exporting report for:', {
  //     selectedService,
  //     selectedCity,
  //     vendors: allVendors,
  //   });
  // };

  const handleExportReport = () => {
    if (!allVendors || allVendors.length === 0) {
      alert('No vendors to export');
      return;
    }

    // Format data for Excel
    const exportData = allVendors.map((vendor) => ({
      'Vendor Name': vendor.contactPersonName || 'No Name',
      Email: vendor.email || '',
      'Business Name': vendor.businessName || 'No Business Name',
      'Group Name': vendor.groupName || '',
      City: vendor.city || '',
      Mobile: vendor.mobile || '',
    }));

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Vendors');

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
    });

    saveAs(blob, `${selectedService}_Vendors_${selectedCity || 'All'}.xlsx`);
  };

  const handleAddVendor = () => {
    navigate('/create-vendor-group', {
      state: {
        prefillService: selectedService,
        prefillCity: selectedCity !== 'All' ? selectedCity : '',
      },
    });
  };
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await apiGetAllCities();
        setCities(res?.data?.data || []);
      } catch (err) {
        console.error('Failed to fetch cities', err);
      }
    };

    fetchCities();
  }, []);

  useEffect(() => {
    dispatch(fetchVendorGroups(selectedCity !== 'All' ? selectedCity : ''));
  }, [dispatch, selectedCity]);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex min-w-0 md:ml-64 max-md:pt-16 flex-col">
        {/* Header */}
        <div className="bg-white border-b border-black px-6 py-4 flex justify-between items-start flex-shrink-0">
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex flex-wrap gap-2 justify-between items-center mt-2 w-full">
              <div className="flex items-center border border-black px-2 w-full sm:w-[70%]">
                <Search size={18} className="text-black mr-2" />
                <input
                  type="text"
                  placeholder="Search vendors by name, business, or email..."
                  className="py-2 text-sm w-full outline-none"
                />
              </div>
              <div className="flex items-center gap-3 ml-4">
                <span className="text-black font-medium">Admin</span>
                <div className="w-10 h-10 bg-gray-300 flex items-center rounded-full justify-center text-white font-semibold">
                  A
                </div>
              </div>
            </div>
            <h1 className="text-2xl md:text-[36px] font-semibold text-black">
              {selectedService} Lead Management
            </h1>
            <p className="text-[18px] font-normal text-gray-700">
              Manage {selectedService.toLowerCase()} vendors and lead
              distribution
            </p>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-3 md:p-6">
          <div className="max-w-7xl mx-auto">
            {/* Filters Row */}
            <div className="mb-6 flex flex-col md:flex-row md:items-end gap-3 md:gap-6">
              {/* Service Filter */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-black mb-2">
                  Service Category
                </label>
                <select
                  value={selectedService}
                  onChange={(e) => handleServiceChange(e.target.value)}
                  className="w-full px-4 py-2 border border-black outline-none bg-white"
                >
                  {services.map((service, idx) => (
                    <option key={idx} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
              </div>

              {/* City Filter */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-black mb-2">
                  Filter by City
                </label>
                <div className="flex items-center gap-2">
                  <Search size={18} className="text-gray-400" />
                  {/* <select
                    value={selectedCity}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="w-full px-4 py-2 border border-black outline-none bg-white"
                  >
                    {cities.map((city, idx) => (
                      <option key={idx} value={city}>
                        {city}
                      </option>
                    ))}
                  </select> */}
                  <select
                    value={selectedCity}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="w-full px-4 py-2 border border-black outline-none bg-white"
                  >
                    <option value="All">All</option>

                    {cities.map((city) => (
                      <option key={city._id} value={city.cityName}>
                        {city.cityName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleExportReport}
                  className="flex items-center gap-2 px-4 py-2 border border-black bg-white hover:bg-gray-100 text-sm font-medium"
                >
                  <img src={resolveImageUrl(exportt)} alt="export" className="w-4 h-4" />
                  Export Report
                </button>
                <button
                  onClick={handleAddVendor}
                  className="px-4 py-2 border border-black bg-white text-black hover:bg-gray-100 text-sm font-medium"
                >
                  + Add Vendor to Group
                </button>
              </div>
            </div>

            {/* Loading State */}
            {vendorGroupsLoading && (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">
                  Loading vendor data...
                </span>
              </div>
            )}

            {/* Error State */}
            {vendorGroupsError && (
              <div className="mb-4 p-3 bg-red-100 text-red-800 rounded-lg">
                Error loading vendor groups: {vendorGroupsError}
              </div>
            )}

            {/* Service Cards */}
            {!vendorGroupsLoading && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                  {serviceCards.map((card) => (
                    <div
                      key={card.id}
                      className="border border-black p-4 relative bg-white flex flex-col"
                    >
                      <div className="w-6 h-6 mb-3 flex items-center justify-center">
                        <img
                          src={resolveImageUrl(card.image)}
                          alt="icon"
                          className="w-5 h-5 object-contain"
                        />
                      </div>
                      <h3 className="text-sm font-medium text-black mb-2 min-h-10">
                        {card.title}
                      </h3>
                      {card.description && (
                        <p className="text-xs text-black mb-3">
                          {card.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-auto pt-3">
                        <span className="text-sm text-black font-semibold">
                          {card.count} {card.count === 1 ? 'Item' : 'Items'}
                        </span>
                        <button className="px-3 py-1 text-xs border border-black hover:bg-gray-50">
                          View More
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Vendors Table */}
                <div className="bg-white border border-black">
                  <div className="px-6 py-4 border-b border-black flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-black">
                      {selectedService} Vendors ({totalVendors})
                    </h2>
                    <span className="text-sm text-gray-600">
                      Showing vendors from {totalGroups} groups
                      {selectedCity &&
                        selectedCity !== 'All' &&
                        ` in ${selectedCity}`}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse whitespace-nowrap border border-black">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
                            Vendor Details
                          </th>
                          <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
                            Business Info
                          </th>
                          <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
                            Group & Location
                          </th>
                          <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
                            Contact
                          </th>
                          {/* <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
                            Status
                          </th> */}
                          <th className="border border-black px-6 py-3 text-left text-xs font-semibold text-black">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {allVendors.length === 0 ? (
                          <tr>
                            <td
                              colSpan="6"
                              className="border border-black px-6 py-8 text-center text-gray-500"
                            >
                              <Users
                                size={48}
                                className="mx-auto mb-3 text-gray-400"
                              />
                              <p className="text-lg font-medium">
                                No vendors found
                              </p>
                              <p className="text-sm mt-1">
                                {selectedCity && selectedCity !== 'All'
                                  ? `No ${selectedService.toLowerCase()} vendors found in ${selectedCity}`
                                  : `No ${selectedService.toLowerCase()} vendors found`}
                              </p>
                            </td>
                          </tr>
                        ) : (
                          allVendors.map((vendor, idx) => (
                            <tr
                              key={`${vendor._id}-${idx}`}
                              className="hover:bg-gray-50"
                            >
                              <td className="border border-black px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                    <Users
                                      size={16}
                                      className="text-blue-600"
                                    />
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-black">
                                      {vendor.contactPersonName || 'No Name'}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      {vendor.email}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="border border-black px-6 py-4">
                                <div className="flex items-center gap-2 text-sm text-black">
                                  <Building size={14} />
                                  {vendor.businessName || 'No Business Name'}
                                </div>
                              </td>
                              <td className="border border-black px-6 py-4">
                                <div className="text-sm text-black">
                                  <div className="font-medium">
                                    {vendor.groupName}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {vendor.city}
                                  </div>
                                </div>
                              </td>
                              <td className="border border-black px-6 py-4">
                                <div className="flex items-center gap-2 text-sm text-black">
                                  <Phone size={14} />
                                  {vendor.mobile || 'No Phone'}
                                </div>
                              </td>
                              {/* <td className="border border-black px-6 py-4">
                                <span
                                  className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                                    vendor.status === 'paused'
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-green-100 text-green-700'
                                  }`}
                                >
                                  {vendor.status === 'paused'
                                    ? 'Paused'
                                    : 'Active'}
                                </span>
                              </td> */}

                              <td className="border border-black px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleEditClick(vendor)}
                                    className="p-1 hover:bg-gray-100 rounded"
                                    title="Edit Vendor"
                                  >
                                    <img
                                      src={resolveImageUrl(edit1)}
                                      alt="Edit"
                                      className="w-4 h-4 object-contain"
                                    />
                                  </button>
                                  <button
                                    onClick={() => handleProfileClick(vendor)}
                                    className="p-1 hover:bg-gray-100 rounded"
                                    title="View Profile"
                                  >
                                    <img
                                      src={resolveImageUrl(profile)}
                                      alt="Profile"
                                      className="w-4 h-4 object-contain"
                                    />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryDetail;
