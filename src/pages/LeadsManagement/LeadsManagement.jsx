import { resolveImageUrl } from "../../utils/imageUrl";
// import React, { useState, useEffect, useCallback } from 'react';
// import { Trash2, Search, X, Plus } from 'lucide-react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import Sidebar from '../../components/Sidebar';
// import totalLeads from '../../assets/Icons/totalLeads.png';
// import Cities from '../../assets/Icons/Cities.png';
// import vendos from '../../assets/Icons/vendos.png';
// import articles from '../../assets/Icons/articles.png';
// import {
//   apiGetAllPublicLeads,
//   apiDeletePublicLead,
//   apiGetAllCities,
//   apiGetVendorsByService,
// } from '../../service/api';
// import { toast } from 'react-toastify';

// const formatBudget = (budget) => {
//   if (!budget) return '-';
//   if (budget.includes('+')) {
//     const value = Number(budget.replace('+', ''));
//     return `₹ ${value / 1000}k+`;
//   }
//   if (budget.includes('-')) {
//     const [min, max] = budget.split('-').map(Number);
//     return `₹ ${min / 1000}k – ${max / 1000}k`;
//   }
//   const num = Number(budget);
//   return `₹ ${num / 1000}k`;
// };

// const LeadsTable = ({
//   leads,
//   selectedLeads,
//   setSelectedLeads,
//   currentPage,
//   leadsPerPage,
//   handleDelete,
// }) => {
//   const startIdx = (currentPage - 1) * leadsPerPage;
//   const paginatedLeads = leads.slice(startIdx, startIdx + leadsPerPage);
//   const navigate = useNavigate();

//   const handleSelectLead = (id) => {
//     if (selectedLeads.includes(id)) {
//       setSelectedLeads(selectedLeads.filter((leadId) => leadId !== id));
//     } else {
//       setSelectedLeads([...selectedLeads, id]);
//     }
//   };

//   const handleSelectAll = () => {
//     if (selectedLeads.length === paginatedLeads.length) {
//       setSelectedLeads([]);
//     } else {
//       setSelectedLeads(paginatedLeads.map((lead) => lead._id));
//     }
//   };

//   return (
//     <div className="bg-white border border-black shadow-sm flex flex-col h-[500px]">
//       <div className="overflow-auto flex-1">
//         <table className="w-full text-sm min-w-max">
//           <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
//             <tr>
//               <th className="px-6 py-3">
//                 <input
//                   type="checkbox"
//                   checked={
//                     selectedLeads.length === paginatedLeads.length &&
//                     paginatedLeads.length > 0
//                   }
//                   onChange={handleSelectAll}
//                 />
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Customer Name
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Mobile Number
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Email
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Address
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Budget
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Request Service
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Date
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Status
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Assign Vendor Group
//               </th>
//               <th className="px-6 py-3 text-left text-[18px] font-inter whitespace-nowrap">
//                 Delete
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             {paginatedLeads.map((lead) => (
//               <tr
//                 key={lead._id}
//                 className="border-b border-gray-200 hover:bg-gray-50"
//               >
//                 <td className="px-6 py-3">
//                   <input
//                     type="checkbox"
//                     checked={selectedLeads.includes(lead._id)}
//                     onChange={() => handleSelectLead(lead._id)}
//                   />
//                 </td>
//                 <td className="px-6 py-3 text-black font-normal text-[18px] whitespace-nowrap">
//                   {lead.name}
//                 </td>
//                 <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
//                   {lead.contact}
//                 </td>
//                 <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
//                   {lead.email}
//                 </td>
//                 <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
//                   {lead.address}
//                 </td>
//                 <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
//                   {formatBudget(lead.eventBudget)}
//                 </td>
//                 <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
//                   {lead.serviceName}
//                 </td>
//                 <td className="px-6 py-3 text-[#413F3F] font-normal text-[18px] whitespace-nowrap">
//                   {new Date(lead.eventDate).toLocaleDateString()}
//                 </td>
//                 <td className="px-6 py-3 whitespace-nowrap">
//                   <span
//                     className={`px-3 py-1 rounded-full text-sm font-medium ${
//                       lead.status === 'assigned'
//                         ? 'bg-green-100 text-green-700'
//                         : 'bg-blue-100 text-blue-700'
//                     }`}
//                   >
//                     {lead.status === 'assigned' ? 'Assigned' : 'New Lead'}
//                   </span>
//                 </td>

//                 <td className="px-6 py-3 whitespace-nowrap">
//                   {(lead.assignedSingleVendor &&
//                     typeof lead.assignedSingleVendor === 'object') ||
//                   (lead.assignedVendorGroup &&
//                     typeof lead.assignedVendorGroup === 'object') ? (
//                     <div className="flex items-center gap-2">
//                       <div className="flex flex-col">
//                         <span
//                           className={`px-3 py-1 rounded text-sm font-medium ${
//                             lead.assignedSingleVendor &&
//                             typeof lead.assignedSingleVendor === 'object'
//                               ? 'bg-purple-100 text-purple-700'
//                               : 'bg-green-100 text-green-700'
//                           }`}
//                         >
//                           {lead.assignedSingleVendor &&
//                           typeof lead.assignedSingleVendor === 'object'
//                             ? lead.assignedSingleVendor.businessName
//                             : lead.assignedVendorGroup &&
//                                 typeof lead.assignedVendorGroup === 'object'
//                               ? lead.assignedVendorGroup.groupName
//                               : '—'}
//                         </span>
//                         <span className="text-xs text-gray-500 mt-1 ml-1">
//                           {lead.assignedSingleVendor &&
//                           typeof lead.assignedSingleVendor === 'object'
//                             ? ` ${lead.assignedSingleVendor.mobile || 'N/A'}`
//                             : lead.assignedVendorGroup &&
//                                 typeof lead.assignedVendorGroup === 'object'
//                               ? ' Vendor Group'
//                               : ''}
//                         </span>
//                       </div>
//                       <button
//                         onClick={() => {
//                           navigate('/vendor-group', {
//                             state: { leadId: lead._id, isReassign: true },
//                           });
//                         }}
//                         className="px-2 py-1 border rounded hover:bg-blue-50 hover:border-blue-600 text-xs whitespace-nowrap"
//                         title="Re-assign vendor or group"
//                       >
//                         Re-assign
//                       </button>
//                     </div>
//                   ) : (
//                     <button
//                       onClick={() => {
//                         navigate('/vendor-group', {
//                           state: { leadId: lead._id },
//                         });
//                       }}
//                       className="w-8 h-8 flex items-center justify-center border rounded hover:bg-gray-100"
//                       title="Assign Vendor or Group"
//                     >
//                       <Plus size={16} />
//                     </button>
//                   )}
//                 </td>

//                 <td className="px-6 py-3 whitespace-nowrap">
//                   <button
//                     className="text-gray-600 hover:text-red-600"
//                     onClick={() => handleDelete(lead)}
//                   >
//                     <Trash2 size={18} />
//                   </button>
//                 </td>
//               </tr>
//             ))}
//             {paginatedLeads.length === 0 && (
//               <tr>
//                 <td colSpan={11} className="text-center py-4 text-gray-500">
//                   No leads found.
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// const LeadsManagement = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [leads, setLeads] = useState([]);
//   const [filteredLeads, setFilteredLeads] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [selectedLeads, setSelectedLeads] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [filterDays, setFilterDays] = useState(30);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [deleteModal, setDeleteModal] = useState({ show: false, lead: null });
//   const [lastUpdated, setLastUpdated] = useState(0);
//   const leadsPerPage = 10;
//   const [cityStats, setCityStats] = useState({
//     totalCities: 0,
//     totalAreas: 0,
//     activeCities: 0,
//   });
//   const [vendorCount, setVendorCount] = useState(0);

//   const fetchVendorsCount = useCallback(async () => {
//     try {
//       const res = await apiGetVendorsByService('Photography');
//       if (Array.isArray(res?.data)) {
//         setVendorCount(res.data.length);
//       }
//     } catch (error) {
//       console.error('Error fetching vendors:', error);
//       toast.error('Failed to fetch vendors count');
//     }
//   }, []);

//   const fetchCities = useCallback(async () => {
//     try {
//       const res = await apiGetAllCities();
//       if (res?.data?.success) {
//         setCityStats({
//           totalCities: res.data.totalCities,
//           totalAreas: res.data.totalAreas,
//           activeCities: res.data.activeCities,
//         });
//       }
//     } catch (error) {
//       console.error('Error fetching cities:', error);
//       toast.error('Failed to fetch cities');
//     }
//   }, []);

//   // ✅ FIXED: Fetch leads function
//   const fetchLeads = useCallback(async () => {
//     try {
//       setLoading(true);
//       const res = await apiGetAllPublicLeads();

//       if (res?.data?.success) {
//         console.log('📥 Fetched leads with populated data:', res.data.leads);

//         // ✅ ENHANCED DEBUG: Check exact structure
//         res.data.leads.forEach((lead, index) => {
//           console.log(`\n=== Lead ${index + 1}: ${lead.name} ===`);
//           console.log('Lead ID:', lead._id);
//           console.log('Status:', lead.status);

//           if (lead.assignedSingleVendor) {
//             console.log('✅ Has Single Vendor:');
//             console.log('  Type:', typeof lead.assignedSingleVendor);
//             console.log(
//               '  Is Object:',
//               typeof lead.assignedSingleVendor === 'object',
//             );
//             console.log(
//               '  Business Name:',
//               lead.assignedSingleVendor?.businessName,
//             );
//             console.log('  Full Object:', lead.assignedSingleVendor);
//           }

//           if (lead.assignedVendorGroup) {
//             console.log('✅ Has Vendor Group:');
//             console.log('  Type:', typeof lead.assignedVendorGroup);
//             console.log(
//               '  Is Object:',
//               typeof lead.assignedVendorGroup === 'object',
//             );
//             console.log('  Group Name:', lead.assignedVendorGroup?.groupName);
//             console.log('  Full Object:', lead.assignedVendorGroup);
//           }

//           if (!lead.assignedSingleVendor && !lead.assignedVendorGroup) {
//             console.log('❌ No assignment');
//           }
//         });

//         setLeads(res.data.leads || []);
//         setLastUpdated(Date.now());
//       }
//     } catch (error) {
//       console.error('Error fetching leads:', error);
//       toast.error('Failed to fetch leads');
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   // Initial fetch and auto-refresh
//   useEffect(() => {
//     fetchLeads();
//     fetchCities();
//     fetchVendorsCount();
//     const intervalId = setInterval(fetchLeads, 180000); // 3 minutes
//     return () => clearInterval(intervalId);
//   }, [fetchLeads, fetchCities, fetchVendorsCount]);

//   // ✅ FIXED: Refetch when returning from vendor group assignment
//   useEffect(() => {
//     if (location.state?.assignedLeadId) {
//       const { assignmentType, assignmentName } = location.state;

//       console.log('🔄 Lead assigned! Refetching data...');
//       console.log('Assignment Type:', assignmentType);
//       console.log('Assignment Name:', assignmentName);

//       // Show success toast
//       toast.success(
//         `Lead ${location.state.isReassign ? 're-assigned' : 'assigned'} to ${
//           assignmentType === 'single' ? 'vendor' : 'group'
//         }: ${assignmentName}`,
//       );

//       // Force refetch
//       fetchLeads();

//       // Clear navigation state after a delay to prevent loops
//       setTimeout(() => {
//         navigate(location.pathname, { replace: true, state: {} });
//       }, 500);
//     }
//   }, [location.state, fetchLeads, navigate, location.pathname]);

//   // Filter + Search
//   useEffect(() => {
//     const now = new Date();
//     const filtered = leads.filter((lead) => {
//       const leadDate = new Date(lead.eventDate);
//       const withinDays = (now - leadDate) / (1000 * 60 * 60 * 24) <= filterDays;
//       const matchesSearch =
//         lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         lead.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         lead.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         lead.serviceName.toLowerCase().includes(searchTerm.toLowerCase());
//       return withinDays && matchesSearch;
//     });

//     setFilteredLeads(filtered);
//     setCurrentPage(1);
//   }, [leads, filterDays, searchTerm]);

//   const totalPages = Math.ceil(filteredLeads.length / leadsPerPage);

//   // Handle delete
//   const handleDelete = (lead) => {
//     setDeleteModal({ show: true, lead });
//   };

//   const confirmDelete = async () => {
//     try {
//       await apiDeletePublicLead(deleteModal.lead._id);
//       setLeads(leads.filter((l) => l._id !== deleteModal.lead._id));
//       setDeleteModal({ show: false, lead: null });
//       toast.success('Lead deleted successfully');
//     } catch (error) {
//       console.error('Delete failed:', error);
//       toast.error('Failed to delete lead');
//     }
//   };

//   return (
//     <div className="flex h-screen bg-gray-100 overflow-hidden">
//       <Sidebar />
//       <div className="flex-1 flex flex-col min-w-0 md:ml-64 max-md:pt-16 overflow-hidden">
//         {/* Header */}
//         <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-start flex-shrink-0">
//           <div className="flex-1 flex flex-col gap-2">
//             <div className="flex justify-between items-center mt-2 w-full">
//               <div className="flex items-center border border-gray-300 rounded px-2 w-[70%]">
//                 <Search size={18} className="text-gray-400 mr-2" />
//                 <input
//                   type="text"
//                   placeholder="Search anything here....."
//                   className="py-2 text-sm w-full outline-none"
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                 />
//               </div>
//               <div className="ml-4 flex gap-2">
//                 <select
//                   value={filterDays}
//                   onChange={(e) => setFilterDays(Number(e.target.value))}
//                   className="border border-gray-300 rounded px-3 py-1"
//                 >
//                   <option value={7}>Last 7 days</option>
//                   <option value={30}>Last 30 days</option>
//                   <option value={90}>Last 90 days</option>
//                 </select>
//               </div>
//             </div>
//             <h1 className="text-[36px] font-semibold text-black">
//               Lead Management <span className="font-semibold">Dashboard</span>
//             </h1>
//           </div>
//         </div>

//         <div className="flex-1 overflow-y-auto">
//           <div className="p-6">
//             {/* Stats cards */}
//             <div className="grid grid-cols-4 gap-4 mb-6">
//               {[
//                 {
//                   label: 'Total Leads',
//                   value: filteredLeads.length,
//                   icon: totalLeads,
//                   change: `+${Math.floor(Math.random() * 20)}% from last month`,
//                 },
//                 {
//                   label: 'Cities',
//                   value: cityStats.totalCities,
//                   icon: Cities,
//                   change: `${cityStats.activeCities} active cities`,
//                 },
//                 {
//                   label: 'Active Vendors',
//                   value: vendorCount,
//                   icon: vendos,
//                   change: `Photography service vendors`,
//                 },
//                 {
//                   label: 'Active Services',
//                   value: '4',
//                   icon: articles,
//                   change: '+42% from last month',
//                 },
//               ].map((stat, idx) => (
//                 <div
//                   key={idx}
//                   className="bg-white p-4 border border-black shadow-sm flex items-center justify-between"
//                 >
//                   <div>
//                     <p className="text-black text-[20px] font-medium font-poppins mb-1">
//                       {stat.label}
//                     </p>
//                     <p className="text-[20px] font-medium text-black">
//                       {stat.value}
//                     </p>
//                     <p className="text-[16px] font-medium text-black mt-2">
//                       {stat.change}
//                     </p>
//                   </div>
//                   <img
//                     src={resolveImageUrl(stat.icon)}
//                     alt={`${stat.label} icon`}
//                     className="w-8 h-8 object-contain"
//                   />
//                 </div>
//               ))}
//             </div>

//             {/* Auto refresh indicator */}
//             <div className="flex justify-between items-center mb-2">
//               {lastUpdated > 0 && (
//                 <p className="text-sm text-gray-500">
//                   Last updated at{' '}
//                   <span className="font-medium text-black">
//                     {new Date(lastUpdated).toLocaleTimeString([], {
//                       hour: '2-digit',
//                       minute: '2-digit',
//                       hour12: true,
//                     })}
//                   </span>{' '}
//                   <span className="italic">
//                     (every 3 minutes automatically refreshing)
//                   </span>
//                 </p>
//               )}
//               <button
//                 onClick={() => {
//                   console.log('🔄 Manual refresh triggered');
//                   fetchLeads();
//                 }}
//                 className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-100 flex items-center gap-2"
//               >
//                 <svg
//                   className="w-4 h-4"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
//                   />
//                 </svg>
//                 Refresh Now
//               </button>
//             </div>

//             {/* Lead Table */}
//             {loading ? (
//               <div className="text-center py-12">
//                 <p className="text-gray-500">Loading leads...</p>
//               </div>
//             ) : (
//               <LeadsTable
//                 leads={filteredLeads}
//                 selectedLeads={selectedLeads}
//                 setSelectedLeads={setSelectedLeads}
//                 currentPage={currentPage}
//                 leadsPerPage={leadsPerPage}
//                 handleDelete={handleDelete}
//               />
//             )}

//             {/* Pagination */}
//             <div className="flex justify-end mt-4 gap-2">
//               <button
//                 disabled={currentPage === 1}
//                 onClick={() => setCurrentPage((prev) => prev - 1)}
//                 className="px-3 py-1 border rounded disabled:opacity-50"
//               >
//                 Prev
//               </button>
//               <span className="px-3 py-1 border rounded">
//                 {currentPage} / {totalPages || 1}
//               </span>
//               <button
//                 disabled={currentPage === totalPages || totalPages === 0}
//                 onClick={() => setCurrentPage((prev) => prev + 1)}
//                 className="px-3 py-1 border rounded disabled:opacity-50"
//               >
//                 Next
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Delete Confirmation Modal */}
//       {deleteModal.show && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white p-6 rounded shadow-md w-[400px]">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-xl font-bold text-black">Confirm Delete</h2>
//               <button
//                 onClick={() => setDeleteModal({ show: false, lead: null })}
//               >
//                 <X size={20} />
//               </button>
//             </div>
//             <p className="mb-6 text-gray-700">
//               Are you sure you want to delete lead{' '}
//               <strong>{deleteModal.lead.name}</strong>?
//             </p>
//             <div className="flex justify-end gap-4">
//               <button
//                 className="px-4 py-2 border rounded text-gray-700"
//                 onClick={() => setDeleteModal({ show: false, lead: null })}
//               >
//                 Cancel
//               </button>
//               <button
//                 className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
//                 onClick={confirmDelete}
//               >
//                 Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default LeadsManagement;

import React, { useState, useEffect, useCallback } from 'react';
import { Trash2, Search, X, Plus } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import totalLeads from '../../assets/Icons/totalLeads.png';
import Cities from '../../assets/Icons/Cities.png';
import vendos from '../../assets/Icons/vendos.png';
import articles from '../../assets/Icons/articles.png';
import {
  apiGetAllPublicLeads,
  apiDeletePublicLead,
  apiGetAllCities,
  apiGetVendorsByService,
  apiGetAllAdminLeads,
  apiDeletAdminLead,
  apiGetAllVendors,
  apiGetVendorStats,
  apiGetLeadStats,
  apiGetAllNavigationServices,
  apiGetServiceStats,
} from '../../service/api';
import { toast } from 'react-toastify';

const formatBudget = (budget) => {
  if (!budget) return '-';
  if (budget.includes('+')) {
    const value = Number(budget.replace('+', ''));
    return `₹ ${value / 1000}k+`;
  }
  if (budget.includes('-')) {
    const [min, max] = budget.split('-').map(Number);
    return `₹ ${min / 1000}k – ${max / 1000}k`;
  }
  const num = Number(budget);
  return `₹ ${num / 1000}k`;
};

const LeadsTable = ({
  leads,
  selectedLeads,
  setSelectedLeads,
  currentPage,
  leadsPerPage,
  handleDelete,
}) => {
  const startIdx = (currentPage - 1) * leadsPerPage;
  const paginatedLeads = leads.slice(startIdx, startIdx + leadsPerPage);
  const navigate = useNavigate();

  const handleSelectLead = (id) => {
    if (selectedLeads.includes(id)) {
      setSelectedLeads(selectedLeads.filter((leadId) => leadId !== id));
    } else {
      setSelectedLeads([...selectedLeads, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedLeads.length === paginatedLeads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(paginatedLeads.map((lead) => lead._id));
    }
  };

  return (
    <div className="bg-white border border-black shadow-sm flex flex-col h-[500px]">
      <div className="overflow-auto flex-1">
        <table className="w-full text-sm min-w-max">
          <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
            <tr>
              <th className="px-3 md:px-6 py-3">
                <input
                  type="checkbox"
                  checked={
                    selectedLeads.length === paginatedLeads.length &&
                    paginatedLeads.length > 0
                  }
                  onChange={handleSelectAll}
                />
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Customer Name
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Mobile Number
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Email
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Address
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Budget
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Request Service
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Date
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Status
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Lead Type
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Verified
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Assign Vendor Group
              </th>
              <th className="px-3 md:px-6 py-3 text-left text-sm md:text-[18px] font-inter whitespace-nowrap">
                Delete
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedLeads.map((lead) => (
              <tr
                key={lead._id}
                className="border-b border-gray-200 hover:bg-gray-50"
              >
                <td className="px-3 md:px-6 py-3">
                  <input
                    type="checkbox"
                    checked={selectedLeads.includes(lead._id)}
                    onChange={() => handleSelectLead(lead._id)}
                  />
                </td>
                <td className="px-3 md:px-6 py-3 text-black font-normal text-sm md:text-[18px] whitespace-nowrap">
                  {lead.name}
                </td>
                <td className="px-3 md:px-6 py-3 text-[#413F3F] font-normal text-sm md:text-[18px] whitespace-nowrap">
                  {lead.contact}
                </td>
                <td className="px-3 md:px-6 py-3 text-[#413F3F] font-normal text-sm md:text-[18px] whitespace-nowrap">
                  {lead.email}
                </td>
                <td className="px-3 md:px-6 py-3 text-[#413F3F] font-normal text-sm md:text-[18px] whitespace-nowrap">
                  {lead.address}
                </td>
                <td className="px-3 md:px-6 py-3 text-[#413F3F] font-normal text-sm md:text-[18px] whitespace-nowrap">
                  {formatBudget(lead.eventBudget)}
                </td>
                <td className="px-3 md:px-6 py-3 text-[#413F3F] font-normal text-sm md:text-[18px] whitespace-nowrap">
                  {lead.serviceName || '-'}
                </td>
                <td className="px-3 md:px-6 py-3 text-[#413F3F] font-normal text-sm md:text-[18px] whitespace-nowrap">
                  {lead.eventDate
                    ? new Date(lead.eventDate).toLocaleDateString()
                    : new Date(lead.createdAt).toLocaleDateString()}
                </td>
                <td className="px-3 md:px-6 py-3 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${lead.status === 'assigned'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-blue-100 text-blue-700'
                      }`}
                  >
                    {lead.status === 'assigned' ? 'Assigned' : 'New Lead'}
                  </span>
                </td>
                <td className="px-3 md:px-6 py-3 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${lead.leadType === 'admin'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-orange-100 text-orange-700'
                      }`}
                  >
                    {lead.leadType === 'admin' ? 'Admin' : 'Public'}
                  </span>
                </td>

                <td className="px-3 md:px-6 py-3 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${lead.isVerified
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                      }`}
                  >
                    {lead.isVerified ? 'Verified' : 'Unverified'}
                  </span>
                </td>

                <td className="px-3 md:px-6 py-3 whitespace-nowrap">
                  {(lead.assignedSingleVendor &&
                    typeof lead.assignedSingleVendor === 'object') ||
                    (lead.assignedVendorGroup &&
                      typeof lead.assignedVendorGroup === 'object') ? (
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col">
                        <span
                          className={`px-3 py-1 rounded text-sm font-medium ${lead.assignedSingleVendor &&
                            typeof lead.assignedSingleVendor === 'object'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-green-100 text-green-700'
                            }`}
                        >
                          {lead.assignedSingleVendor &&
                            typeof lead.assignedSingleVendor === 'object'
                            ? lead.assignedSingleVendor.businessName
                            : lead.assignedVendorGroup &&
                              typeof lead.assignedVendorGroup === 'object'
                              ? lead.assignedVendorGroup.groupName
                              : '—'}
                        </span>
                        <span className="text-xs text-gray-500 mt-1 ml-1">
                          {lead.assignedSingleVendor &&
                            typeof lead.assignedSingleVendor === 'object'
                            ? ` ${lead.assignedSingleVendor.mobile || 'N/A'}`
                            : lead.assignedVendorGroup &&
                              typeof lead.assignedVendorGroup === 'object'
                              ? ' Vendor Group'
                              : ''}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          navigate('/vendor-group', {
                            state: {
                              leadId: lead._id,
                              leadType: lead.leadType, //  PASS leadType
                              isReassign: true,
                            },
                          });
                        }}
                        className="px-2 py-1 border rounded hover:bg-blue-50 hover:border-blue-600 text-xs whitespace-nowrap"
                        title="Re-assign vendor or group"
                      >
                        Re-assign
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        navigate('/vendor-group', {
                          state: {
                            leadId: lead._id,
                            leadType: lead.leadType, //  PASS leadType
                          },
                        });
                      }}
                      className="w-8 h-8 flex items-center justify-center border rounded hover:bg-gray-100"
                      title="Assign Vendor or Group"
                    >
                      <Plus size={16} />
                    </button>
                  )}
                </td>

                <td className="px-3 md:px-6 py-3 whitespace-nowrap">
                  <button
                    className="text-gray-600 hover:text-red-600"
                    onClick={() => handleDelete(lead)}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {paginatedLeads.length === 0 && (
              <tr>
                <td colSpan={12} className="text-center py-4 text-gray-500">
                  No leads found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const LeadsManagement = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filterDays, setFilterDays] = useState('total');
  const [deleteModal, setDeleteModal] = useState({ show: false, lead: null });
  const [lastUpdated, setLastUpdated] = useState(0);
  const leadsPerPage = 10;
  // const [cityStats, setCityStats] = useState({
  //   totalCities: 0,
  //   totalAreas: 0,
  //   activeCities: 0,
  // });
  const [cityStats, setCityStats] = useState({
    totalCities: 0,
    currentMonthCities: 0,
    lastMonthCities: 0,
  });

  const [vendorCount, setVendorCount] = useState(0);
  const [vendorStats, setVendorStats] = useState({
    totalVendors: 0,
    currentMonthVendors: 0,
    lastMonthVendors: 0,
  });

  const [leadStats, setLeadStats] = useState({
    totalLeads: 0,
    currentMonthLeads: 0,
    lastMonthLeads: 0,
  });
  const [serviceCount, setServiceCount] = useState(0);
  const [serviceStats, setServiceStats] = useState({
    totalServices: 0,
    growthPercentage: 0,
  });

  // const fetchVendorsCount = useCallback(async () => {
  //   try {
  //     const res = await apiGetVendorsByService('Photography');
  //     if (Array.isArray(res?.data)) {
  //       setVendorCount(res.data.length);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching vendors:', error);
  //     toast.error('Failed to fetch vendors count');
  //   }
  // }, []);
  const fetchVendorsCount = useCallback(async () => {
    try {
      const res = await apiGetAllVendors();

      console.log('Vendor API response:', res.data);

      if (res?.data?.success && Array.isArray(res.data.data)) {
        setVendorCount(res.data.data.length);
      } else {
        setVendorCount(0);
      }
    } catch (error) {
      console.error('Error fetching vendors:', error);
      toast.error('Failed to fetch vendors count');
      setVendorCount(0);
    }
  }, []);

  const fetchVendorStats = useCallback(async () => {
    try {
      const res = await apiGetVendorStats();

      if (res?.data?.success) {
        setVendorStats({
          totalVendors: res.data.totalVendors,
          currentMonthVendors: res.data.currentMonthVendors,
          lastMonthVendors: res.data.lastMonthVendors,
        });
      }
    } catch (error) {
      console.error('Error fetching vendor stats:', error);
    }
  }, []);

  const fetchLeadStats = useCallback(async () => {
    try {
      const res = await apiGetLeadStats();

      if (res?.data?.success) {
        setLeadStats(res.data);
      }
    } catch (error) {
      console.error('Error fetching lead stats:', error);
    }
  }, []);

  const fetchServicesCount = useCallback(async () => {
    try {
      const res = await apiGetAllNavigationServices();

      if (res?.data?.success && Array.isArray(res.data.data)) {
        setServiceCount(res.data.data.length);
      } else {
        setServiceCount(0);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      setServiceCount(0);
    }
  }, []);

  const fetchServiceStats = useCallback(async () => {
    try {
      const res = await apiGetServiceStats();

      if (res?.data?.success) {
        setServiceStats(res.data);
      }
    } catch (error) {
      console.error('Error fetching service stats:', error);
    }
  }, []);

  const fetchCities = useCallback(async () => {
    try {
      const res = await apiGetAllCities();
      if (res?.data?.success) {
        setCityStats({
          totalCities: res.data.totalCities,
          totalAreas: res.data.totalAreas,
          activeCities: res.data.activeCities,
        });
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
      toast.error('Failed to fetch cities');
    }
  }, []);

  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);

      const [publicRes, adminRes] = await Promise.all([
        apiGetAllPublicLeads(),
        apiGetAllAdminLeads(),
      ]);

      let allLeads = [];

      if (publicRes?.data?.success) {
        const publicLeads = publicRes.data.leads.map((l) => ({
          ...l,
          leadType: 'public',
        }));
        allLeads = allLeads.concat(publicLeads);
      }

      if (adminRes?.data?.success) {
        const adminLeads = adminRes.data.leads.map((l) => ({
          ...l,
          leadType: 'admin',
          serviceName: l.serviceName || 'Admin Created Lead',
          eventDate: l.eventDate || l.createdAt,
        }));
        allLeads = allLeads.concat(adminLeads);
      }

      allLeads.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setLeads(allLeads);
      setLastUpdated(Date.now());

      console.log('📥 All fetched leads:', allLeads);
    } catch (error) {
      console.error('Error fetching leads:', error);
      toast.error('Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
    fetchCities();
    fetchVendorsCount();
    fetchVendorStats();
    fetchLeadStats();
    fetchServicesCount();
    fetchServiceStats();
    const intervalId = setInterval(fetchLeads, 60000);
    return () => clearInterval(intervalId);
  }, [
    fetchLeads,
    fetchCities,
    fetchVendorsCount,
    fetchVendorStats,
    fetchLeadStats,
    fetchServicesCount,
    fetchServiceStats,
  ]);

  useEffect(() => {
    if (location.state?.assignedLeadId) {
      const { assignmentType, assignmentName } = location.state;

      console.log('🔄 Lead assigned! Refetching data...');
      console.log('Assignment Type:', assignmentType);
      console.log('Assignment Name:', assignmentName);

      toast.success(
        `Lead ${location.state.isReassign ? 're-assigned' : 'assigned'} to ${assignmentType === 'single' ? 'vendor' : 'group'
        }: ${assignmentName}`,
      );

      fetchLeads();

      setTimeout(() => {
        navigate(location.pathname, { replace: true, state: {} });
      }, 500);
    }
  }, [location.state, fetchLeads, navigate, location.pathname]);

  useEffect(() => {
    const now = new Date();
    const filtered = leads.filter((lead) => {
      const leadDate = new Date(lead.eventDate || lead.createdAt);
      const withinDays =
        filterDays === 'total'
          ? true
          : (new Date() - leadDate) / (1000 * 60 * 60 * 24) <= filterDays;

      const matchesSearch =
        (lead.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.contact || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.address || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.serviceName || '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (lead.leadType || '').toLowerCase().includes(searchTerm.toLowerCase());

      return withinDays && matchesSearch;
    });

    setFilteredLeads(filtered);
    setCurrentPage(1);
  }, [leads, filterDays, searchTerm]);

  const totalPages = Math.ceil(filteredLeads.length / leadsPerPage);

  const handleDelete = (lead) => {
    setDeleteModal({ show: true, lead });
  };

  const confirmDelete = async () => {
    try {
      const lead = deleteModal.lead;

      if (lead.leadType === 'admin') {
        await apiDeletAdminLead(lead._id);
      } else {
        await apiDeletePublicLead(lead._id);
      }

      setLeads((prev) => prev.filter((l) => l._id !== lead._id));
      setDeleteModal({ show: false, lead: null });
      toast.success('Lead deleted successfully');
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error('Failed to delete lead');
    }
  };

  const netVendorIncrease =
    vendorStats.currentMonthVendors - vendorStats.lastMonthVendors;

  let vendorChangeText = '';

  if (netVendorIncrease > 0) {
    vendorChangeText = `+${netVendorIncrease} vendors from last month`;
  } else if (netVendorIncrease < 0) {
    vendorChangeText = `${netVendorIncrease} vendors from last month`;
  } else {
    vendorChangeText = 'No change from last month';
  }

  const netLeadIncrease =
    leadStats.currentMonthLeads - leadStats.lastMonthLeads;

  let leadChangeText = '';

  if (netLeadIncrease > 0) {
    leadChangeText = `+${netLeadIncrease} leads from last month`;
  } else if (netLeadIncrease < 0) {
    leadChangeText = `${netLeadIncrease} leads from last month`;
  } else {
    leadChangeText = 'No change from last month';
  }

  const netServiceIncrease =
    serviceStats.currentMonthServices - serviceStats.lastMonthServices;

  let serviceChangeText = '';

  if (netServiceIncrease > 0) {
    serviceChangeText = `+${netServiceIncrease} services from last month`;
  } else if (netServiceIncrease < 0) {
    serviceChangeText = `${netServiceIncrease} services from last month`;
  } else {
    serviceChangeText = 'No change from last month';
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 md:ml-64 max-md:pt-16 overflow-hidden">
        <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-2 md:py-4 flex justify-between items-start flex-shrink-0">
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex flex-wrap gap-2 justify-between items-center mt-2 w-full">
              <div className="flex items-center border border-gray-300 rounded px-2 w-full sm:w-[70%]">
                <Search size={18} className="text-gray-400 mr-2" />
                <input
                  type="text"
                  placeholder="Search by name, email, contact, service, lead type..."
                  className="py-2 text-sm w-full outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="sm:ml-4 flex flex-wrap gap-2">
                <select
                  value={filterDays}
                  onChange={(e) =>
                    setFilterDays(
                      e.target.value === 'total'
                        ? 'total'
                        : Number(e.target.value),
                    )
                  }
                  className="border border-gray-300 rounded px-3 py-1"
                >
                  <option value={7}>Last 7 days</option>
                  <option value={30}>Last 30 days</option>
                  <option value={90}>Last 90 days</option>
                  <option value="total">Total</option>
                </select>
              </div>
            </div>
            <h1 className="text-2xl md:text-[36px] font-semibold text-black">
              Lead Management <span className="font-semibold">Dashboard</span>
            </h1>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-3 md:p-6">
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 mb-6">
              {[
                // {
                //   label: 'Total Leads',
                //   value: filteredLeads.length,
                //   icon: totalLeads,
                //   change: `+${Math.floor(Math.random() * 20)}% from last month`,
                // },
                {
                  label: 'Total Leads',
                  value: leadStats.totalLeads,
                  icon: totalLeads,
                  change: leadChangeText,
                },

                {
                  label: 'Cities',
                  value: cityStats.totalCities,
                  icon: Cities,
                  change: `${cityStats.activeCities} active cities`,
                },
                // {
                //   label: 'Active Vendors',
                //   value: vendorCount,
                //   icon: vendos,
                //   change: `+${Math.floor(Math.random() * 20)}% from last month`,
                // },
                {
                  label: 'Active Vendors',
                  value: vendorStats.totalVendors,
                  icon: vendos,
                  change: vendorChangeText,
                },

                // {
                //   label: 'Active Services',
                //   value: serviceCount,
                //   icon: articles,
                //   change: `${serviceCount} total services`,
                // },
                {
                  label: 'Active Services',
                  value: serviceStats.totalServices,
                  icon: articles,
                  change: serviceChangeText,
                },
                ,
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-white p-4 border border-black shadow-sm flex items-center justify-between"
                >
                  <div>
                    <p className="text-black text-[20px] font-medium font-poppins mb-1">
                      {stat.label}
                    </p>
                    <p className="text-[20px] font-medium text-black">
                      {stat.value}
                    </p>
                    <p className="text-[16px] font-medium text-black mt-2">
                      {stat.change}
                    </p>
                  </div>
                  <img
                    src={resolveImageUrl(stat.icon)}
                    alt={`${stat.label} icon`}
                    className="w-8 h-8 object-contain"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 justify-between items-center mb-2">
              {lastUpdated > 0 && (
                <p className="text-sm text-gray-500">
                  Last updated at{' '}
                  <span className="font-medium text-black">
                    {new Date(lastUpdated).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </span>{' '}
                  <span className="italic">
                    (every 1 minute automatically refreshing)
                  </span>
                </p>
              )}
              <button
                onClick={() => {
                  console.log('🔄 Manual refresh triggered');
                  fetchLeads();
                }}
                className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-100 flex items-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Refresh Now
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading leads...</p>
              </div>
            ) : (
              <LeadsTable
                leads={filteredLeads}
                selectedLeads={selectedLeads}
                setSelectedLeads={setSelectedLeads}
                currentPage={currentPage}
                leadsPerPage={leadsPerPage}
                handleDelete={handleDelete}
              />
            )}
            {/* Quick Actions Section */}
            <div className="bg-white p-4 border border-black shadow-sm mb-4 flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/create-new-lead')}
                className="flex-1 flex flex-col items-center justify-center border border-gray-300 rounded p-4 hover:bg-gray-100"
              >
                <Plus size={24} className="mb-1" />
                <span className="text-black font-medium text-sm">
                  Add A New Lead
                </span>
                <span className="text-gray-500 text-xs">
                  Create a new lead manually
                </span>
              </button>

              <button
                onClick={() => toast.info('Lead Distribution Method clicked')}
                className="flex-1 flex flex-col items-center justify-center border border-gray-300 rounded p-4 hover:bg-gray-100"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 mb-1 text-gray-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h18M3 12h18M3 21h18"
                  />
                </svg>
                <span className="text-black font-medium text-sm">
                  Lead Distribution Method
                </span>
                <span className="text-gray-500 text-xs">
                  Select how to distribute selected leads
                </span>
              </button>
            </div>

            <div className="flex justify-end mt-4 gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Prev
              </button>
              <span className="px-3 py-1 border rounded">
                {currentPage} / {totalPages || 1}
              </span>
              <button
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-md w-[calc(100%-2rem)] max-w-[400px]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-black">Confirm Delete</h2>
              <button
                onClick={() => setDeleteModal({ show: false, lead: null })}
              >
                <X size={20} />
              </button>
            </div>
            <p className="mb-6 text-gray-700">
              Are you sure you want to delete lead{' '}
              <strong>{deleteModal.lead.name}</strong>?
            </p>
            <div className="flex justify-end gap-4">
              <button
                className="px-4 py-2 border rounded text-gray-700"
                onClick={() => setDeleteModal({ show: false, lead: null })}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadsManagement;
