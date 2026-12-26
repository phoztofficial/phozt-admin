// import React, {
//   useEffect,
//   useRef,
//   useMemo,
//   useState,
//   useCallback,
// } from 'react';
// import { useLocation, useParams, useNavigate } from 'react-router-dom';
// import { X, Pause, Plus, RefreshCw } from 'lucide-react';
// import Sidebar from '../../components/Sidebar';
// import {
//   apiGetVendorLeadsByAdmin,
//   apiGetReturnedLeadsByVendorForAdmin,
//   apiGetAllPublicLeads,
//   apiGetAllAdminLeads,
//   apiAssignSingleVendor,
//   apiToggleVendorStatus,
//   apiGetVendorById,
// } from '../../service/api';

// const toId = (val) => {
//   if (!val) return null;
//   if (typeof val === 'string') return val;
//   if (typeof val === 'object' && val._id) return String(val._id);
//   return String(val);
// };

// const EditCategoryDetails = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { id: vendorId } = useParams();

//   // location.state has vendor name/groupData but its STATUS IS STALE after a toggle.
//   // We use it only for non-status display fields to avoid a loading flash.
//   // Status is ALWAYS fetched fresh from the API on every mount.
//   const stateVendor = location.state?.vendor ?? null;

//   const [vendorInfo, setVendorInfo] = useState(stateVendor); // name, groupData etc.
//   const [vendorStatus, setVendorStatus] = useState(null); // null = not yet loaded

//   const [assignedLeads, setAssignedLeads] = useState([]);
//   const [returnedLeads, setReturnedLeads] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const [allLeads, setAllLeads] = useState([]);
//   const [leadLoading, setLeadLoading] = useState(false);

//   const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
//   const [isReassignMode, setIsReassignMode] = useState(false);
//   const [selectedLeadToReplace, setSelectedLeadToReplace] = useState(null);

//   const groupId = vendorInfo?.groupData?._id ?? null;

//   // ─── ALWAYS fetch fresh vendor from API on mount ──────────────────────────
//   // This is the ONLY source of truth for status.
//   // location.state is intentionally ignored for status because it captures
//   // the value at navigation time and goes stale after a pause/resume toggle.
//   useEffect(() => {
//     if (!vendorId) return;

//     const fetchFreshVendor = async () => {
//       try {
//         const res = await apiGetVendorById(vendorId);
//         const fresh = res.data.vendor;

//         // Always set the authoritative status from the DB
//         setVendorStatus(fresh.status ?? 'active');

//         // Merge fresh data with state data — fresh wins for status,
//         // stateVendor wins for groupData (which the plain Vendor doc lacks)
//         setVendorInfo((prev) => ({
//           ...(prev ?? {}), // keep groupData from location.state if present
//           ...fresh, // overwrite everything else (including status) with DB values
//           groupData: prev?.groupData ?? fresh.groupData ?? null,
//         }));
//       } catch (err) {
//         console.error('Failed to fetch vendor:', err);
//         // Last-resort fallback so the page doesn't stay blank
//         if (stateVendor) {
//           setVendorStatus(stateVendor.status ?? 'active');
//         }
//       }
//     };

//     fetchFreshVendor();
//   }, [vendorId]); // eslint-disable-line react-hooks/exhaustive-deps

//   // ─── Assigned + returned leads ────────────────────────────────────────────
//   const fetchAssignedLeads = useCallback(async () => {
//     if (!vendorId) return;
//     try {
//       setLoading(true);
//       const [assignedRes, returnedRes] = await Promise.all([
//         apiGetVendorLeadsByAdmin(vendorId),
//         apiGetReturnedLeadsByVendorForAdmin(vendorId),
//       ]);

//       const assigned = (assignedRes?.data?.leads ?? []).map((lead) => ({
//         ...lead,
//         leadType: lead.isAdminLead ? 'admin' : 'public',
//       }));

//       const returned = (returnedRes?.data?.leads ?? []).filter((lead) => {
//         const leadGroupId = toId(lead.assignedVendorGroup);
//         if (groupId) return !leadGroupId || leadGroupId === String(groupId);
//         return !leadGroupId;
//       });

//       setAssignedLeads(assigned);
//       setReturnedLeads(returned);
//     } catch (err) {
//       console.error('Failed to fetch vendor leads:', err);
//     } finally {
//       setLoading(false);
//     }
//   }, [vendorId, groupId]);

//   useEffect(() => {
//     fetchAssignedLeads();
//   }, [fetchAssignedLeads]);

//   // ─── All leads (modal) ────────────────────────────────────────────────────
//   const fetchAllLeads = useCallback(async () => {
//     try {
//       setLeadLoading(true);
//       const [publicRes, adminRes] = await Promise.all([
//         apiGetAllPublicLeads(),
//         apiGetAllAdminLeads(),
//       ]);
//       const publicLeads = (publicRes?.data?.leads ?? []).map((l) => ({
//         ...l,
//         leadType: 'public',
//       }));
//       const adminLeads = (adminRes?.data?.leads ?? []).map((l) => ({
//         ...l,
//         leadType: 'admin',
//       }));
//       setAllLeads([...publicLeads, ...adminLeads]);
//     } catch (err) {
//       console.error('Failed to fetch all leads:', err);
//     } finally {
//       setLeadLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchAllLeads();
//   }, [fetchAllLeads]);

//   // ─── Toggle pause / resume ────────────────────────────────────────────────
//   const handleTogglePause = async () => {
//     try {
//       const res = await apiToggleVendorStatus(vendorId);
//       const newStatus = res.data.vendor.status;
//       setVendorStatus(newStatus);
//       setVendorInfo((prev) => (prev ? { ...prev, status: newStatus } : prev));
//       alert(res.data.message);
//     } catch (err) {
//       console.error('Toggle status error:', err);
//       alert('Failed to update status');
//     }
//   };

//   // ─── Assign / reassign ────────────────────────────────────────────────────
//   const handleAssignLeadToVendor = async (newLead) => {
//     try {
//       if (!vendorId) return;
//       await apiAssignSingleVendor({
//         leadId: newLead._id,
//         vendorId,
//         leadType: newLead.leadType,
//         ...(selectedLeadToReplace && {
//           previousLeadId: selectedLeadToReplace._id,
//           previousLeadType: selectedLeadToReplace.leadType,
//         }),
//       });
//       setIsLeadModalOpen(false);
//       setSelectedLeadToReplace(null);
//       setIsReassignMode(false);
//       await Promise.all([fetchAssignedLeads(), fetchAllLeads()]);
//       alert('Lead assigned successfully');
//     } catch (err) {
//       console.error('Assign error:', err.response?.data ?? err.message);
//       alert('Failed to assign lead. Please try again.');
//     }
//   };

//   // ─── Derived values ───────────────────────────────────────────────────────
//   const unassignedLeads = useMemo(() => {
//     return allLeads.filter(
//       (lead) =>
//         !toId(lead.assignedSingleVendor) &&
//         !toId(lead.assignedVendorGroup) &&
//         lead._id !== selectedLeadToReplace?._id,
//     );
//   }, [allLeads, selectedLeadToReplace]);

//   const assignedCount = assignedLeads.length;
//   const returnedCount = returnedLeads.length;

//   const remainingLeads = useMemo(
//     () =>
//       allLeads.filter(
//         (l) => !toId(l.assignedSingleVendor) && !toId(l.assignedVendorGroup),
//       ).length,
//     [allLeads],
//   );

//   const progressPercentage = useMemo(() => {
//     if (!assignedCount) return 0;
//     return Math.min(100, Math.round((returnedCount / assignedCount) * 100));
//   }, [returnedCount, assignedCount]);

//   // ─── Guards ───────────────────────────────────────────────────────────────
//   if (!vendorId) {
//     return <div className="p-8 text-red-600">Error: No vendor ID in URL.</div>;
//   }

//   // Show spinner until the fresh API fetch has resolved vendorStatus.
//   // This prevents a flicker where the stale status from location.state
//   // is shown for a split second before the real status arrives.
//   if (vendorStatus === null) {
//     return (
//       <div className="flex items-center justify-center h-screen">
//         <div className="flex flex-col items-center gap-3 text-gray-500">
//           <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
//           <span className="text-sm">Loading vendor…</span>
//         </div>
//       </div>
//     );
//   }

//   // ─── Render ───────────────────────────────────────────────────────────────
//   return (
//     <div className="flex h-screen bg-gray-50">
//       <Sidebar />

//       <div className="flex-1 overflow-y-auto p-8">
//         {/* Top bar */}
//         <div className="flex items-center justify-between mb-8">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-full bg-gray-800 text-white flex items-center justify-center font-semibold">
//               A
//             </div>
//             <span className="font-medium text-gray-700">Alex</span>
//           </div>
//         </div>

//         {/* Package card */}
//         <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
//           {/* Header */}
//           <div className="flex items-start justify-between mb-6">
//             <div>
//               <h2 className="text-xl font-semibold text-gray-900">
//                 {vendorInfo?.businessName ?? 'Vendor'} – Lead Package
//               </h2>
//               {/* Badge — driven entirely by vendorStatus from the API, never from location.state */}
//               <span
//                 className={`inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-medium ${
//                   vendorStatus === 'paused'
//                     ? 'bg-yellow-100 text-yellow-700'
//                     : 'bg-green-100 text-green-700'
//                 }`}
//               >
//                 {vendorStatus === 'paused' ? 'Paused' : 'Active'}
//               </span>
//             </div>
//             <button
//               onClick={() => navigate(-1)}
//               className="px-4 py-1.5 border border-black text-sm rounded hover:bg-gray-50"
//             >
//               Back
//             </button>
//           </div>

//           {/* Progress */}
//           <div className="mb-6">
//             <div className="flex justify-between text-xs text-gray-500 mb-1">
//               <span>Package Progress</span>
//               <span>{progressPercentage}%</span>
//             </div>
//             <div className="w-full bg-gray-100 rounded-full h-2.5">
//               <div
//                 className="bg-black h-2.5 rounded-full transition-all duration-500"
//                 style={{ width: `${progressPercentage}%` }}
//               />
//             </div>
//           </div>

//           {/* Stats */}
//           <div className="grid grid-cols-3 gap-4 mb-8">
//             {[
//               { label: 'Assigned Leads', value: loading ? '—' : assignedCount },
//               {
//                 label: 'Remaining Leads',
//                 value: loading ? '—' : remainingLeads,
//               },
//               { label: 'Returned Leads', value: loading ? '—' : returnedCount },
//             ].map(({ label, value }) => (
//               <div
//                 key={label}
//                 className="border border-gray-200 rounded-lg p-4 text-center"
//               >
//                 <div className="text-2xl font-bold text-gray-900">{value}</div>
//                 <div className="text-xs text-gray-500 mt-1">{label}</div>
//               </div>
//             ))}
//           </div>

//           {/* Actions — button text/style also driven by vendorStatus from API */}
//           <div className="flex flex-wrap gap-3">
//             <button
//               onClick={handleTogglePause}
//               className={`flex items-center gap-2 px-6 py-3 border rounded text-sm font-medium transition-colors ${
//                 vendorStatus === 'paused'
//                   ? 'border-green-600 text-green-700 hover:bg-green-50'
//                   : 'border-yellow-500 text-yellow-700 hover:bg-yellow-50'
//               }`}
//             >
//               <Pause size={16} />
//               {vendorStatus === 'paused' ? 'Resume Package' : 'Pause Package'}
//             </button>

//             <button
//               onClick={() => {
//                 setIsLeadModalOpen(true);
//                 setIsReassignMode(false);
//                 setSelectedLeadToReplace(null);
//                 fetchAllLeads();
//               }}
//               className="flex items-center gap-2 px-6 py-3 border border-black text-sm rounded hover:bg-gray-50"
//             >
//               <Plus size={16} /> Add Leads
//             </button>

//             <button
//               onClick={() => {
//                 setIsReassignMode(true);
//                 setIsLeadModalOpen(false);
//                 setSelectedLeadToReplace(null);
//               }}
//               className="flex items-center gap-2 px-6 py-3 border border-black text-sm rounded hover:bg-gray-50"
//             >
//               <RefreshCw size={16} /> Reassign Leads
//             </button>
//           </div>
//         </div>

//         {/* Step 1: pick which assigned lead to replace */}
//         {isReassignMode && (
//           <div className="max-w-3xl mx-auto mt-6 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="font-semibold text-gray-800">
//                 Assigned Leads — click &quot;Reassign&quot; to replace one
//               </h3>
//               <button
//                 onClick={() => {
//                   setIsReassignMode(false);
//                   setSelectedLeadToReplace(null);
//                 }}
//                 className="text-gray-400 hover:text-black"
//               >
//                 <X size={18} />
//               </button>
//             </div>
//             {loading ? (
//               <p className="text-sm text-gray-500">Loading…</p>
//             ) : assignedLeads.length === 0 ? (
//               <p className="text-sm text-gray-500">No assigned leads found</p>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="w-full text-sm text-left">
//                   <thead className="text-xs text-gray-500 uppercase border-b">
//                     <tr>
//                       {['Name', 'Phone', 'Email', 'Type', 'Action'].map((h) => (
//                         <th key={h} className="py-2 pr-4">
//                           {h}
//                         </th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {assignedLeads.map((lead) => (
//                       <tr
//                         key={lead._id}
//                         className="border-b last:border-0 hover:bg-gray-50"
//                       >
//                         <td className="py-2 pr-4">{lead.name ?? '—'}</td>
//                         <td className="py-2 pr-4">{lead.contact ?? '—'}</td>
//                         <td className="py-2 pr-4">{lead.email ?? '—'}</td>
//                         <td className="py-2 pr-4 capitalize">
//                           {lead.leadType}
//                         </td>
//                         <td className="py-2">
//                           <button
//                             onClick={() => {
//                               setSelectedLeadToReplace(lead);
//                               setIsLeadModalOpen(true);
//                               fetchAllLeads();
//                             }}
//                             className="px-3 py-1 border border-blue-600 text-blue-700 text-xs rounded hover:bg-blue-50"
//                           >
//                             Reassign
//                           </button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Step 2: pick the new unassigned lead */}
//         {isLeadModalOpen && (
//           <div className="max-w-3xl mx-auto mt-6 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
//             <div className="flex items-center justify-between mb-2">
//               <h3 className="font-semibold text-gray-800">
//                 {selectedLeadToReplace
//                   ? `Replacing "${selectedLeadToReplace.name ?? 'this lead'}" — pick new lead`
//                   : 'All Available Unassigned Leads'}
//               </h3>
//               <button
//                 onClick={() => {
//                   setIsLeadModalOpen(false);
//                   setSelectedLeadToReplace(null);
//                 }}
//                 className="text-gray-400 hover:text-black"
//               >
//                 <X size={18} />
//               </button>
//             </div>
//             {selectedLeadToReplace && (
//               <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded px-3 py-2 mb-4">
//                 &quot;{selectedLeadToReplace.name}&quot; will be unassigned and
//                 replaced with your selection.
//               </p>
//             )}
//             {leadLoading ? (
//               <p className="text-sm text-gray-500">Loading leads…</p>
//             ) : unassignedLeads.length === 0 ? (
//               <p className="text-sm text-gray-500">No unassigned leads found</p>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="w-full text-sm text-left">
//                   <thead className="text-xs text-gray-500 uppercase border-b">
//                     <tr>
//                       {['Name', 'Phone', 'Email', 'Type', 'Action'].map((h) => (
//                         <th key={h} className="py-2 pr-4">
//                           {h}
//                         </th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {unassignedLeads.map((lead) => (
//                       <tr
//                         key={lead._id}
//                         className="border-b last:border-0 hover:bg-gray-50"
//                       >
//                         <td className="py-2 pr-4">{lead.name ?? 'N/A'}</td>
//                         <td className="py-2 pr-4">{lead.contact ?? 'N/A'}</td>
//                         <td className="py-2 pr-4">{lead.email ?? 'N/A'}</td>
//                         <td className="py-2 pr-4 capitalize">
//                           {lead.leadType}
//                         </td>
//                         <td className="py-2">
//                           <button
//                             onClick={() => handleAssignLeadToVendor(lead)}
//                             className="px-3 py-1 border border-green-600 text-green-700 text-xs rounded hover:bg-green-50"
//                           >
//                             {selectedLeadToReplace
//                               ? 'Replace with this'
//                               : 'Assign'}
//                           </button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default EditCategoryDetails;

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { X, Pause, Plus, RefreshCw } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import {
  apiGetVendorLeadsByAdmin,
  apiGetReturnedLeadsByVendorForAdmin,
  apiGetAllPublicLeads,
  apiGetAllAdminLeads,
  apiAssignSingleVendor,
  apiToggleVendorStatus,
  apiGetVendorById,
} from '../../service/api';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const toId = (val) => {
  if (!val) return null;
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val._id) return String(val._id);
  return String(val);
};

const EditCategoryDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id: vendorId } = useParams();
  const stateVendor = location.state?.vendor ?? null;
  const [vendorInfo, setVendorInfo] = useState(stateVendor);
  const [vendorStatus, setVendorStatus] = useState(null);
  const [assignedLeads, setAssignedLeads] = useState([]);
  const [returnedLeads, setReturnedLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allLeads, setAllLeads] = useState([]);
  const [leadLoading, setLeadLoading] = useState(false);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [isReassignMode, setIsReassignMode] = useState(false);
  const [selectedLeadToReplace, setSelectedLeadToReplace] = useState(null);
  const groupId = vendorInfo?.groupData?._id ?? null;

  useEffect(() => {
    if (!vendorId) return;

    const fetchFreshVendor = async () => {
      try {
        const res = await apiGetVendorById(vendorId);
        const fresh = res.data.vendor;

        setVendorStatus(fresh.status ?? 'active');

        setVendorInfo((prev) => ({
          ...(prev ?? {}),
          ...fresh,
          groupData: prev?.groupData ?? fresh.groupData ?? null,
        }));
      } catch (err) {
        console.error('Failed to fetch vendor:', err);

        if (stateVendor) {
          setVendorStatus(stateVendor.status ?? 'active');
        }
      }
    };

    fetchFreshVendor();
  }, [vendorId]);

  const fetchAssignedLeads = useCallback(async () => {
    if (!vendorId) return;
    try {
      setLoading(true);
      const [assignedRes, returnedRes] = await Promise.all([
        apiGetVendorLeadsByAdmin(vendorId),
        apiGetReturnedLeadsByVendorForAdmin(vendorId),
      ]);

      const assigned = (assignedRes?.data?.leads ?? []).map((lead) => ({
        ...lead,
        leadType: lead.isAdminLead ? 'admin' : 'public',
      }));

      const returned = (returnedRes?.data?.leads ?? []).filter((lead) => {
        const leadGroupId = toId(lead.assignedVendorGroup);
        if (groupId) return !leadGroupId || leadGroupId === String(groupId);
        return !leadGroupId;
      });

      setAssignedLeads(assigned);
      setReturnedLeads(returned);
    } catch (err) {
      console.error('Failed to fetch vendor leads:', err);
    } finally {
      setLoading(false);
    }
  }, [vendorId, groupId]);

  useEffect(() => {
    fetchAssignedLeads();
  }, [fetchAssignedLeads]);

  const fetchAllLeads = useCallback(async () => {
    try {
      setLeadLoading(true);
      const [publicRes, adminRes] = await Promise.all([
        apiGetAllPublicLeads(),
        apiGetAllAdminLeads(),
      ]);
      const publicLeads = (publicRes?.data?.leads ?? []).map((l) => ({
        ...l,
        leadType: 'public',
      }));
      const adminLeads = (adminRes?.data?.leads ?? []).map((l) => ({
        ...l,
        leadType: 'admin',
      }));
      setAllLeads([...publicLeads, ...adminLeads]);
    } catch (err) {
      console.error('Failed to fetch all leads:', err);
    } finally {
      setLeadLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllLeads();
  }, [fetchAllLeads]);

  const handleTogglePause = async () => {
    try {
      const res = await apiToggleVendorStatus(vendorId);
      const newStatus = res.data.vendor.status;
      setVendorStatus(newStatus);
      setVendorInfo((prev) => (prev ? { ...prev, status: newStatus } : prev));
      toast.success(res.data.message);
    } catch (err) {
      console.error('Toggle status error:', err);
      toast.error('Failed to update status');
    }
  };

  const handleAssignLeadToVendor = async (newLead) => {
    try {
      if (!vendorId) return;
      await apiAssignSingleVendor({
        leadId: newLead._id,
        vendorId,
        leadType: newLead.leadType,
        ...(selectedLeadToReplace && {
          previousLeadId: selectedLeadToReplace._id,
          previousLeadType: selectedLeadToReplace.leadType,
        }),
      });
      setIsLeadModalOpen(false);
      setSelectedLeadToReplace(null);
      setIsReassignMode(false);
      await Promise.all([fetchAssignedLeads(), fetchAllLeads()]);
      toast.success('Lead assigned successfully');
    } catch (err) {
      console.error('Assign error:', err.response?.data ?? err.message);
      toast.error('Vendor is paused. Cannot assign or reassign leads.');
    }
  };

  const unassignedLeads = useMemo(() => {
    return allLeads.filter(
      (lead) =>
        !toId(lead.assignedSingleVendor) &&
        !toId(lead.assignedVendorGroup) &&
        lead._id !== selectedLeadToReplace?._id,
    );
  }, [allLeads, selectedLeadToReplace]);

  const assignedCount = assignedLeads.length;
  const returnedCount = returnedLeads.length;

  const remainingLeads = useMemo(
    () =>
      allLeads.filter(
        (l) => !toId(l.assignedSingleVendor) && !toId(l.assignedVendorGroup),
      ).length,
    [allLeads],
  );

  const progressPercentage = useMemo(() => {
    if (!assignedCount) return 0;
    return Math.min(100, Math.round((returnedCount / assignedCount) * 100));
  }, [returnedCount, assignedCount]);

  if (!vendorId) {
    return <div className="p-8 text-red-600">Error: No vendor ID in URL.</div>;
  }

  if (vendorStatus === null) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
          <span className="text-sm">Loading vendor…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />

      <div className="flex-1 min-w-0 md:ml-64 overflow-y-auto p-4 md:p-8 max-md:pt-16 flex justify-center items-start">
        <div className="w-full min-w-0 max-w-4xl">
          {/* Top bar */}
          {/* <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-800 text-white flex items-center justify-center font-semibold">
                A
              </div>
              <span className="font-medium text-gray-700">Alex</span>
            </div>
          </div> */}

          {/* Package card */}
          <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-sm p-4 md:p-8 shadow-sm">
            {/* Header */}
            <div className="flex flex-wrap gap-3 items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {vendorInfo?.businessName ?? 'Vendor'} – Leads Package
                </h2>

                <span
                  className={`inline-block mt-1 px-5 py-2 rounded-full text-sm font-medium ${
                    vendorStatus === 'paused'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {vendorStatus === 'paused' ? 'Paused' : 'Active'}
                </span>
              </div>
              <button
                onClick={() =>
                  navigate(-1, {
                    state: {
                      statusChanged: true,
                      updatedVendorId: vendorId,
                      updatedVendorStatus: vendorStatus,
                    },
                  })
                }
                className="px-4 py-1.5 border border-black text-sm rounded hover:bg-gray-50"
              >
                ← Back
              </button>
            </div>

            {/* Progress */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-500 mb-1">
                <span>Package Progress</span>
                <span>{progressPercentage}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div
                  className="bg-black h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {[
                // {
                //   label: 'Assigned Leads',
                //   value: loading ? '—' : assignedCount,
                // },
                {
                  label: 'Total Leads',
                  value: leadLoading ? '—' : allLeads.length,
                },
                {
                  label: 'Remaining Leads',
                  value: loading ? '—' : remainingLeads,
                },
                {
                  label: 'Returned Leads',
                  value: loading ? '—' : returnedCount,
                },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="border border-gray-200 rounded-sm p-4 text-center"
                >
                  <div className="text-2xl font-bold text-gray-900">
                    {value}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">{label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleTogglePause}
                className={`flex items-center gap-2 px-6 py-3 border rounded text-sm font-medium transition-colors ${
                  vendorStatus === 'paused'
                    ? 'border-green-600 text-green-700 bg-green-100'
                    : 'border-red-500 text-red-700 bg-red-100'
                }`}
              >
                <Pause size={16} />
                {vendorStatus === 'paused' ? 'Resume Package' : 'Pause Package'}
              </button>

              <button
                onClick={() => {
                  setIsLeadModalOpen(true);
                  setIsReassignMode(false);
                  setSelectedLeadToReplace(null);
                  fetchAllLeads();
                }}
                className="flex items-center gap-2 px-6 py-3 border border-black text-sm rounded hover:bg-gray-50"
              >
                <Plus size={16} /> Add Leads
              </button>

              <button
                onClick={() => {
                  setIsReassignMode(true);
                  setIsLeadModalOpen(false);
                  setSelectedLeadToReplace(null);
                }}
                className="flex items-center gap-2 px-6 py-3 border border-black text-sm rounded hover:bg-gray-50"
              >
                <RefreshCw size={16} /> Reassign Leads
              </button>
            </div>
          </div>

          {/* Step 1: pick which assigned lead to replace */}
          {isReassignMode && (
            <div className="max-w-3xl mx-auto mt-6 bg-white border border-gray-200 rounded-sm p-4 md:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">
                  Assigned Leads — click &quot;Reassign&quot; to replace one
                </h3>
                <button
                  onClick={() => {
                    setIsReassignMode(false);
                    setSelectedLeadToReplace(null);
                  }}
                  className="text-gray-400 hover:text-black"
                >
                  <X size={18} />
                </button>
              </div>
              {loading ? (
                <p className="text-sm text-gray-500">Loading…</p>
              ) : assignedLeads.length === 0 ? (
                <p className="text-sm text-gray-500">No assigned leads found</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left whitespace-nowrap">
                    <thead className="text-xs text-gray-500 uppercase border-b">
                      <tr>
                        {['Name', 'Phone', 'Email', 'Type', 'Action'].map(
                          (h) => (
                            <th key={h} className="py-2 pr-4">
                              {h}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {assignedLeads.map((lead) => (
                        <tr
                          key={lead._id}
                          className="border-b last:border-0 hover:bg-gray-50"
                        >
                          <td className="py-2 pr-4">{lead.name ?? '—'}</td>
                          <td className="py-2 pr-4">{lead.contact ?? '—'}</td>
                          <td className="py-2 pr-4">{lead.email ?? '—'}</td>
                          <td className="py-2 pr-4 capitalize">
                            {lead.leadType}
                          </td>
                          <td className="py-2">
                            <button
                              onClick={() => {
                                setSelectedLeadToReplace(lead);
                                setIsLeadModalOpen(true);
                                fetchAllLeads();
                              }}
                              className="px-3 py-1 border border-blue-600 text-blue-700 text-xs rounded hover:bg-blue-50"
                            >
                              Reassign
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {isLeadModalOpen && (
            <div className="max-w-3xl mx-auto mt-6 bg-white border border-gray-200 rounded-sm p-4 md:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-800">
                  {selectedLeadToReplace
                    ? `Replacing "${selectedLeadToReplace.name ?? 'this lead'}" — pick new lead`
                    : 'All Available Unassigned Leads'}
                </h3>
                <button
                  onClick={() => {
                    setIsLeadModalOpen(false);
                    setSelectedLeadToReplace(null);
                  }}
                  className="text-gray-400 hover:text-black"
                >
                  <X size={18} />
                </button>
              </div>
              {selectedLeadToReplace && (
                <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded px-3 py-2 mb-4">
                  &quot;{selectedLeadToReplace.name}&quot; will be unassigned
                  and replaced with your selection.
                </p>
              )}
              {leadLoading ? (
                <p className="text-sm text-gray-500">Loading leads…</p>
              ) : unassignedLeads.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No unassigned leads found
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left whitespace-nowrap">
                    <thead className="text-xs text-gray-500 uppercase border-b">
                      <tr>
                        {['Name', 'Phone', 'Email', 'Type', 'Action'].map(
                          (h) => (
                            <th key={h} className="py-2 pr-4">
                              {h}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {unassignedLeads.map((lead) => (
                        <tr
                          key={lead._id}
                          className="border-b last:border-0 hover:bg-gray-50"
                        >
                          <td className="py-2 pr-4">{lead.name ?? 'N/A'}</td>
                          <td className="py-2 pr-4">{lead.contact ?? 'N/A'}</td>
                          <td className="py-2 pr-4">{lead.email ?? 'N/A'}</td>
                          <td className="py-2 pr-4 capitalize">
                            {lead.leadType}
                          </td>
                          <td className="py-2">
                            <button
                              onClick={() => handleAssignLeadToVendor(lead)}
                              className="px-3 py-1 border border-green-600 text-green-700 text-xs rounded hover:bg-green-50"
                            >
                              {selectedLeadToReplace
                                ? 'Replace with this'
                                : 'Assign'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditCategoryDetails;
