import { resolveImageUrl } from "../../utils/imageUrl";
// import React, { useEffect, useState } from 'react';
// import { Plus, Trash2, Eye, AlertTriangle, X } from 'lucide-react';
// import { useDispatch, useSelector } from 'react-redux';
// import {
//   fetchVendorGroups,
//   deleteVendorGroup,
//   addVendorToGroup,
//   removeMemberFromGroup,
//   assignLeadToGroup,
// } from '../../redux/adminSlice';
// import Sidebar from '../../components/Sidebar';
// import profile from '../../assets/Icons/profile.png';
// import { useNavigate, useLocation } from 'react-router-dom';
// import {
//   apiGetAllCities,
//   apiGetVendorsByService,
//   apiAssignSingleVendor,
//   apiGetAllVendors,
// } from '../../service/api';
// import { toast } from 'react-toastify';

// const VendorGroupCard = ({
//   group,
//   onView,
//   onAdd,
//   onDeleteGroup,
//   onDeleteMember,
//   leadId,
//   isReassign,
//   dispatch,
//   navigate,
// }) => {
//   const members = group.members || [];

//   const handleAssignLead = () => {
//     if (!leadId) {
//       toast.error('Please select a lead first!');
//       return;
//     }

//     dispatch(assignLeadToGroup({ leadId, groupId: group._id }))
//       .unwrap()
//       .then((res) => {
//         console.log('✅ Group assignment successful:', res);
//         toast.success(
//           `Lead ${isReassign ? 're-assigned' : 'assigned'} to group successfully!`,
//         );

//         setTimeout(() => {
//           navigate('/', {
//             state: {
//               assignedLeadId: leadId,
//               assignmentType: 'group',
//               assignmentName: group.groupName,
//             },
//             replace: true,
//           });
//         }, 500);
//       })
//       .catch((err) => {
//         console.error('❌ Assignment failed:', err);
//         toast.error(err || 'Failed to assign lead');
//       });
//   };

//   return (
//     <div className="bg-white border border-black rounded">
//       <div className="flex justify-between px-4 py-3 border-b border-black">
//         <h3 className="text-[18px] font-medium">{group.groupName}</h3>
//         {leadId && (
//           <button
//             className="border px-3 py-2 hover:bg-green-50 hover:border-green-600 transition-colors"
//             onClick={handleAssignLead}
//           >
//             {isReassign ? 'Re-assign to this Group' : 'Assign to this Group'}
//           </button>
//         )}
//       </div>

//       <div className="p-4 space-y-3">
//         {members.length === 0 && (
//           <p className="text-sm text-gray-500 text-center">No members added</p>
//         )}
//         {members.slice(0, 3).map((m) => (
//           <div
//             key={m._id}
//             className="flex justify-between items-center border border-black px-3 py-2 rounded"
//           >
//             <div className="flex gap-2 items-center">
//               <img src={resolveImageUrl(profile)} alt="" className="w-8 h-8 rounded-full" />
//               <div>
//                 <p className="text-sm font-medium">{m.businessName}</p>
//                 <p className="text-xs text-gray-600">{m.email}</p>
//               </div>
//             </div>
//             <Trash2
//               size={18}
//               className="cursor-pointer hover:text-red-600"
//               onClick={() => onDeleteMember(group, m)}
//             />
//           </div>
//         ))}
//       </div>

//       {members.length > 0 && (
//         <div className="border-t border-black p-3 flex justify-center">
//           <button
//             className="border px-4 py-2 flex gap-2 hover:bg-gray-100"
//             onClick={() => onView(group)}
//           >
//             <Eye size={16} /> View All Members ({members.length})
//           </button>
//         </div>
//       )}

//       <div className="border-t border-black p-3 flex justify-between">
//         <button
//           className="border px-3 py-2 flex gap-2 hover:bg-gray-100"
//           onClick={() => onAdd(group)}
//         >
//           <Plus size={14} /> Add Members
//         </button>
//         <button
//           className="border px-3 py-2 flex gap-2 hover:bg-red-50 hover:text-red-600"
//           onClick={() => onDeleteGroup(group)}
//         >
//           <Trash2 size={14} /> Delete Group
//         </button>
//       </div>
//     </div>
//   );
// };

// const VendorGroup = () => {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const leadId = location.state?.leadId;
//   const isReassign = location.state?.isReassign || false;

//   const { vendorGroups, vendorGroupsLoading } = useSelector((s) => s.admin);

//   const [city, setCity] = useState('');
//   const [cities, setCities] = useState([]);
//   const [modal, setModal] = useState(null);
//   const [activeGroup, setActiveGroup] = useState(null);
//   const [selectedVendor, setSelectedVendor] = useState(null);
//   const [availableVendors, setAvailableVendors] = useState([]);

//   // ✅ Single Vendor Window states
//   const [allVendors, setAllVendors] = useState([]);
//   const [selectedSingleVendor, setSelectedSingleVendor] = useState('');

//   useEffect(() => {
//     console.log('🔍 VendorGroup mounted');
//     console.log('📍 Lead ID:', leadId);
//     console.log('🔄 Is Re-assign:', isReassign);
//   }, [location.state, leadId, isReassign]);

//   useEffect(() => {
//     dispatch(fetchVendorGroups(city));
//   }, [city, dispatch]);

//   useEffect(() => {
//     apiGetAllCities().then((res) => setCities(res?.data?.data || []));
//   }, []);

//   // ✅ Fetch all vendors for Single Vendor Window (no filter)
//   useEffect(() => {
//     const fetchAllVendors = async () => {
//       try {
//         const res = await apiGetAllVendors();

//         console.log('✅ ALL VENDORS:', res.data);

//         if (res?.data?.success) {
//           setAllVendors(res.data.data);
//         }
//       } catch (error) {
//         console.error('❌ Error fetching all vendors:', error);
//         toast.error('Failed to load vendors');
//       }
//     };

//     fetchAllVendors();
//   }, []);

//   const openAddMembers = async (group) => {
//     setActiveGroup(group);
//     setModal('add');

//     try {
//       const res = await apiGetVendorsByService(group.mainService, group.city);
//       const existingIds = group.members.map((m) => m._id);
//       setAvailableVendors(res.data.filter((v) => !existingIds.includes(v._id)));
//     } catch (error) {
//       console.error('Error fetching vendors:', error);
//       toast.error('Failed to load available vendors');
//     }
//   };

//   const confirmAddVendor = (vendorId) => {
//     dispatch(addVendorToGroup({ groupId: activeGroup._id, vendorId }))
//       .unwrap()
//       .then(() => {
//         toast.success('Vendor added successfully!');
//         setModal(null);
//       })
//       .catch((err) => {
//         console.error(err);
//         toast.error('Failed to add vendor');
//       });
//   };

//   const confirmRemoveVendor = () => {
//     dispatch(
//       removeMemberFromGroup({
//         groupId: activeGroup._id,
//         vendorId: selectedVendor._id,
//       }),
//     )
//       .unwrap()
//       .then(() => {
//         toast.success('Vendor removed successfully!');
//         setModal(null);
//       })
//       .catch((err) => {
//         console.error(err);
//         toast.error('Failed to remove vendor');
//       });
//   };

//   const confirmDeleteGroup = () => {
//     dispatch(deleteVendorGroup(activeGroup._id))
//       .unwrap()
//       .then(() => {
//         toast.success('Group deleted successfully!');
//         setModal(null);
//       })
//       .catch((err) => {
//         console.error(err);
//         toast.error('Failed to delete group');
//       });
//   };

//   // ✅ Handle Single Vendor Assignment
//   const handleSingleVendorAssignment = async () => {
//     if (!leadId) {
//       toast.error('No lead selected!');
//       return;
//     }

//     if (!selectedSingleVendor) {
//       toast.error('Please select a vendor');
//       return;
//     }

//     try {
//       const res = await apiAssignSingleVendor({
//         leadId,
//         vendorId: selectedSingleVendor,
//       });

//       if (res?.data?.success) {
//         const vendor = allVendors.find((v) => v._id === selectedSingleVendor);
//         toast.success(
//           `Lead ${isReassign ? 're-assigned' : 'assigned'} to ${vendor?.businessName}!`,
//         );

//         setTimeout(() => {
//           navigate('/', {
//             state: {
//               assignedLeadId: leadId,
//               assignmentType: 'single',
//               assignmentName: vendor?.businessName,
//             },
//             replace: true,
//           });
//         }, 500);
//       }
//     } catch (error) {
//       console.error('Assignment failed:', error);
//       toast.error('Failed to assign vendor');
//     }
//   };

//   return (
//     <div className="flex h-screen bg-gray-50">
//       <Sidebar />
//       <div className="flex-1 min-w-0 md:ml-64 max-md:pt-16 flex flex-col">
//         <div className="bg-white border-b px-6 py-4">
//           <div className="flex justify-between">
//             <div className="flex border px-2 w-full sm:w-[70%]">
//               <input
//                 className="w-full outline-none text-sm py-2"
//                 placeholder="Search anything here..."
//               />
//             </div>
//           </div>
//           <div className="flex flex-wrap gap-3 items-center justify-between mt-2">
//             <h1 className="text-2xl md:text-[36px] font-semibold">Vendor Assignment</h1>
//             {leadId ? (
//               <div
//                 className={`border px-4 py-2 rounded ${
//                   isReassign
//                     ? 'bg-orange-50 border-orange-300'
//                     : 'bg-blue-50 border-blue-300'
//                 }`}
//               >
//                 <p
//                   className={`text-sm ${
//                     isReassign ? 'text-orange-700' : 'text-blue-700'
//                   }`}
//                 >
//                   <strong>
//                     {isReassign ? 'Re-assigning' : 'Assigning'} lead:
//                   </strong>{' '}
//                   {leadId}
//                 </p>
//                 <p
//                   className={`text-xs mt-1 ${
//                     isReassign ? 'text-orange-600' : 'text-blue-600'
//                   }`}
//                 >
//                   Select a vendor group or single vendor to{' '}
//                   {isReassign ? 're-assign' : 'assign'}
//                 </p>
//               </div>
//             ) : (
//               <div className="bg-gray-50 border border-gray-300 px-4 py-2 rounded">
//                 <p className="text-sm text-gray-600">
//                   ⚠️ No lead selected - Go to Lead Management
//                 </p>
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="flex-1 overflow-auto p-6">
//           {/* Vendor Groups Section */}
//           <div className="mb-12">
//             <div className="bg-white p-4 flex justify-between mb-6 border border-gray-200 rounded">
//               <div className="flex gap-4 items-center">
//                 <label className="text-lg font-medium">Select City</label>
//                 <select
//                   value={city}
//                   onChange={(e) => setCity(e.target.value)}
//                   className="border border-black px-3 py-2 rounded"
//                 >
//                   <option value="">All Cities</option>
//                   {cities.map((c) => (
//                     <option key={c._id} value={c.cityName}>
//                       {c.cityName}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//               <button
//                 onClick={() => navigate('/create-vendor-group')}
//                 className="border border-black px-4 py-2 flex gap-2 hover:bg-gray-100 rounded"
//               >
//                 <Plus size={16} /> Create Vendor Group
//               </button>
//             </div>

//             {vendorGroupsLoading ? (
//               <div className="text-center py-12">
//                 <p className="text-gray-500">Loading vendor groups...</p>
//               </div>
//             ) : vendorGroups.length === 0 ? (
//               <div className="text-center py-12">
//                 <p className="text-gray-500">No vendor groups found</p>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {vendorGroups.map((g) => (
//                   <VendorGroupCard
//                     key={g._id}
//                     group={g}
//                     leadId={leadId}
//                     isReassign={isReassign}
//                     dispatch={dispatch}
//                     navigate={navigate}
//                     onView={(grp) => {
//                       setActiveGroup(grp);
//                       setModal('view');
//                     }}
//                     onAdd={openAddMembers}
//                     onDeleteGroup={(grp) => {
//                       setActiveGroup(grp);
//                       setModal('deleteGroup');
//                     }}
//                     onDeleteMember={(grp, m) => {
//                       setActiveGroup(grp);
//                       setSelectedVendor(m);
//                       setModal('deleteMember');
//                     }}
//                   />
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* ✅ Single Vendor Window */}
//           <div className="space-y-4">
//             <h1 className="text-3xl md:text-[43px] font-medium text-black">
//               Single Vendor Window
//             </h1>

//             <div className="flex items-center bg-white p-4 border border-gray-200 rounded gap-2">
//               <select
//                 value={selectedSingleVendor}
//                 onChange={(e) => setSelectedSingleVendor(e.target.value)}
//                 className="border border-gray-300 px-3 py-2 w-full max-w-lg rounded outline-none focus:border-blue-500"
//                 disabled={!leadId}
//               >
//                 <option value="">
//                   {leadId ? 'Select Vendor' : 'Select a lead first'}
//                 </option>
//                 {allVendors.map((vendor) => (
//                   <option key={vendor._id} value={vendor._id}>
//                     {vendor.businessName} - {vendor.mainService || 'No Service'}{' '}
//                     ({vendor.city || 'No City'})
//                   </option>
//                 ))}
//               </select>

//               <button
//                 onClick={handleSingleVendorAssignment}
//                 disabled={!leadId || !selectedSingleVendor}
//                 className={`border border-black px-6 py-2 rounded transition-colors ${
//                   !leadId || !selectedSingleVendor
//                     ? 'opacity-50 cursor-not-allowed'
//                     : 'hover:bg-gray-200'
//                 }`}
//               >
//                 {isReassign ? 'Re-assign' : 'Assign'}
//               </button>
//             </div>

//             {!leadId && (
//               <p className="text-sm text-gray-500 italic">
//                 💡 To assign a single vendor, first select a lead from the Lead
//                 Management table
//               </p>
//             )}
//           </div>
//         </div>

//         {/* Modals - keep existing modal code */}
//         {modal && (
//           <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
//             <div className="bg-white p-6 w-[calc(100%-2rem)] max-w-[500px] max-h-[80vh] overflow-auto relative rounded shadow-lg">
//               <X
//                 className="absolute right-4 top-4 cursor-pointer hover:text-red-600"
//                 onClick={() => setModal(null)}
//               />

//               {modal === 'view' && (
//                 <>
//                   <h2 className="text-xl font-bold mb-4">
//                     {activeGroup.groupName} - All Members
//                   </h2>
//                   <div className="space-y-3">
//                     {activeGroup.members.length === 0 ? (
//                       <p className="text-gray-500">No members in this group</p>
//                     ) : (
//                       activeGroup.members.map((m) => (
//                         <div
//                           key={m._id}
//                           className="flex items-center gap-3 p-3 border rounded"
//                         >
//                           <img
//                             src={resolveImageUrl(profile)}
//                             alt=""
//                             className="w-10 h-10 rounded-full"
//                           />
//                           <div className="flex-1">
//                             <p className="font-medium">{m.businessName}</p>
//                             <p className="text-sm text-gray-600">{m.email}</p>
//                             <p className="text-xs text-gray-500">
//                               {m.mobile} • {m.city}
//                             </p>
//                           </div>
//                         </div>
//                       ))
//                     )}
//                   </div>
//                 </>
//               )}

//               {modal === 'add' && (
//                 <>
//                   <h2 className="text-xl font-bold mb-4">Add Members</h2>
//                   <div className="space-y-2">
//                     {availableVendors.length === 0 ? (
//                       <p className="text-gray-500">
//                         No available vendors for this service
//                       </p>
//                     ) : (
//                       availableVendors.map((v) => (
//                         <div
//                           key={v._id}
//                           className="flex justify-between items-center p-2 border rounded"
//                         >
//                           <div>
//                             <p className="font-medium">{v.businessName}</p>
//                             <p className="text-xs text-gray-600">{v.email}</p>
//                           </div>
//                           <button
//                             className="border px-3 py-1 hover:bg-green-50 hover:border-green-600"
//                             onClick={() => confirmAddVendor(v._id)}
//                           >
//                             Add
//                           </button>
//                         </div>
//                       ))
//                     )}
//                   </div>
//                 </>
//               )}

//               {modal === 'deleteMember' && (
//                 <div className="text-center">
//                   <AlertTriangle
//                     className="text-red-600 mx-auto mb-4"
//                     size={48}
//                   />
//                   <h2 className="text-xl font-bold mb-2">Remove Member</h2>
//                   <p className="text-gray-700 mb-6">
//                     Are you sure you want to remove{' '}
//                     <strong>{selectedVendor.businessName}</strong> from this
//                     group?
//                   </p>
//                   <div className="flex gap-3 justify-center">
//                     <button
//                       onClick={() => setModal(null)}
//                       className="px-4 py-2 border rounded hover:bg-gray-100"
//                     >
//                       Cancel
//                     </button>
//                     <button
//                       onClick={confirmRemoveVendor}
//                       className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
//                     >
//                       Remove
//                     </button>
//                   </div>
//                 </div>
//               )}

//               {modal === 'deleteGroup' && (
//                 <div className="text-center">
//                   <AlertTriangle
//                     className="text-red-600 mx-auto mb-4"
//                     size={48}
//                   />
//                   <h2 className="text-xl font-bold mb-2">Delete Group</h2>
//                   <p className="text-gray-700 mb-6">
//                     Are you sure you want to delete the group{' '}
//                     <strong>{activeGroup.groupName}</strong>? This action cannot
//                     be undone.
//                   </p>
//                   <div className="flex gap-3 justify-center">
//                     <button
//                       onClick={() => setModal(null)}
//                       className="px-4 py-2 border rounded hover:bg-gray-100"
//                     >
//                       Cancel
//                     </button>
//                     <button
//                       onClick={confirmDeleteGroup}
//                       className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
//                     >
//                       Delete
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default VendorGroup;

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Eye, AlertTriangle, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import {
  fetchVendorGroups,
  deleteVendorGroup,
  addVendorToGroup,
  removeMemberFromGroup,
  assignLeadToGroup,
} from '../../redux/adminSlice';
import Sidebar from '../../components/Sidebar';
import profile from '../../assets/Icons/profile.png';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  apiGetAllCities,
  apiGetVendorsByService,
  apiAssignSingleVendor,
  apiGetAllVendors,
} from '../../service/api';

const VendorGroupCard = ({
  group,
  onView,
  onAdd,
  onDeleteGroup,
  onDeleteMember,
  leadId,
  leadType, //  ADD THIS PROP
  isReassign,
  dispatch,
  navigate,
}) => {
  const members = group.members || [];

  // const handleAssignLead = () => {
  //   if (!leadId) {
  //     toast.error('Please select a lead first!');
  //     return;
  //   }

  //   //  PASS leadType
  //   dispatch(assignLeadToGroup({ leadId, groupId: group._id, leadType }))
  //     .unwrap()
  //     .then((res) => {
  //       console.log(' Group assignment successful:', res);
  //       toast.success(
  //         `Lead ${isReassign ? 're-assigned' : 'assigned'} to group successfully!`,
  //       );

  //       setTimeout(() => {
  //         navigate('/', {
  //           state: {
  //             assignedLeadId: leadId,
  //             assignmentType: 'group',
  //             assignmentName: group.groupName,
  //             isReassign,
  //           },
  //           replace: true,
  //         });
  //       }, 500);
  //     })
  //     .catch((err) => {
  //       console.error('❌ Assignment failed:', err);
  //       toast.error(err || 'Failed to assign lead');
  //     });
  // };

  const handleAssignLead = () => {
    if (!leadId) {
      toast.error('Please select a lead first!');
      return;
    }

    // CHECK IF ANY MEMBER IS PAUSED
    const hasPausedVendor = members.some(
      (vendor) => vendor.status === 'paused',
    );

    if (hasPausedVendor) {
      toast.error(
        'Some vendors are paused in this group. Cannot assign or reassign leads.',
      );
      return; //  STOP — do not call API
    }

    //  Continue if all vendors active
    dispatch(assignLeadToGroup({ leadId, groupId: group._id, leadType }))
      .unwrap()
      .then((res) => {
        console.log(' Group assignment successful:', res);
        toast.success(
          `Lead ${isReassign ? 're-assigned' : 'assigned'} to group successfully!`,
        );

        setTimeout(() => {
          navigate('/', {
            state: {
              assignedLeadId: leadId,
              assignmentType: 'group',
              assignmentName: group.groupName,
              isReassign,
            },
            replace: true,
          });
        }, 500);
      })
      .catch((err) => {
        console.error(' Assignment failed:', err);
        toast.error(err || 'Failed to assign lead');
      });
  };

  return (
    <div className="bg-white border border-black rounded">
      <div className="flex justify-between px-4 py-3 border-b border-black">
        <h3 className="text-[18px] font-medium">{group.groupName}</h3>
        {leadId && (
          <button
            className="border px-3 py-2 hover:bg-green-50 hover:border-green-600 transition-colors"
            onClick={handleAssignLead}
          >
            {isReassign ? 'Re-assign to this Group' : 'Assign to this Group'}
          </button>
        )}
      </div>

      <div className="p-4 space-y-3">
        {members.length === 0 && (
          <p className="text-sm text-gray-500 text-center">No members added</p>
        )}
        {members.slice(0, 3).map((m) => (
          <div
            key={m._id}
            className="flex justify-between items-center border border-black px-3 py-2 rounded"
          >
            <div className="flex gap-2 items-center">
              <img src={resolveImageUrl(profile)} alt="" className="w-8 h-8 rounded-full" />
              <div>
                <p className="text-sm font-medium">{m.businessName}</p>
                <p className="text-xs text-gray-600">{m.email}</p>
              </div>
            </div>
            <Trash2
              size={18}
              className="cursor-pointer hover:text-red-600"
              onClick={() => onDeleteMember(group, m)}
            />
          </div>
        ))}
      </div>

      {members.length > 0 && (
        <div className="border-t border-black p-3 flex justify-center">
          <button
            className="border px-4 py-2 flex gap-2 hover:bg-gray-100"
            onClick={() => onView(group)}
          >
            <Eye size={16} /> View All Members ({members.length})
          </button>
        </div>
      )}

      <div className="border-t border-black p-3 flex justify-between">
        <button
          className="border px-3 py-2 flex gap-2 hover:bg-gray-100"
          onClick={() => onAdd(group)}
        >
          <Plus size={14} /> Add Members
        </button>
        <button
          className="border px-3 py-2 flex gap-2 hover:bg-red-50 hover:text-red-600"
          onClick={() => onDeleteGroup(group)}
        >
          <Trash2 size={14} /> Delete Group
        </button>
      </div>
    </div>
  );
};

const VendorGroup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const leadId = location.state?.leadId;
  const leadType = location.state?.leadType;
  const isReassign = location.state?.isReassign || false;

  const { vendorGroups, vendorGroupsLoading } = useSelector((s) => s.admin);

  const [city, setCity] = useState('');
  const [cities, setCities] = useState([]);
  const [modal, setModal] = useState(null);
  const [activeGroup, setActiveGroup] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [availableVendors, setAvailableVendors] = useState([]);

  // Single Vendor Window states
  const [allVendors, setAllVendors] = useState([]);
  const [selectedSingleVendor, setSelectedSingleVendor] = useState('');

  useEffect(() => {
    // console.log(' VendorGroup mounted');
    // console.log(' Lead ID:', leadId);
    // console.log(' Lead Type:', leadType);
    // console.log(' Is Re-assign:', isReassign);
  }, [location.state, leadId, leadType, isReassign]);

  useEffect(() => {
    dispatch(fetchVendorGroups(city));
  }, [city, dispatch]);

  useEffect(() => {
    apiGetAllCities().then((res) => setCities(res?.data?.data || []));
  }, []);

  useEffect(() => {
    const fetchAllVendors = async () => {
      try {
        const res = await apiGetAllVendors();

        // console.log(' ALL VENDORS:', res.data);

        if (res?.data?.success) {
          setAllVendors(res.data.data);
        }
      } catch (error) {
        console.error(' Error fetching all vendors:', error);
        toast.error('Failed to load vendors');
      }
    };

    fetchAllVendors();
  }, []);

  const openAddMembers = async (group) => {
    setActiveGroup(group);
    setModal('add');

    try {
      const res = await apiGetVendorsByService(group.mainService, group.city);
      const existingIds = group.members.map((m) => m._id);
      setAvailableVendors(res.data.filter((v) => !existingIds.includes(v._id)));
    } catch (error) {
      console.error('Error fetching vendors:', error);
      toast.error('Failed to load available vendors');
    }
  };

  const confirmAddVendor = (vendorId) => {
    dispatch(addVendorToGroup({ groupId: activeGroup._id, vendorId }))
      .unwrap()
      .then(() => {
        toast.success('Vendor added successfully!');
        setModal(null);
      })
      .catch((err) => {
        console.error(err);
        toast.error('Failed to add vendor');
      });
  };

  const confirmRemoveVendor = () => {
    dispatch(
      removeMemberFromGroup({
        groupId: activeGroup._id,
        vendorId: selectedVendor._id,
      }),
    )
      .unwrap()
      .then(() => {
        toast.success('Vendor removed successfully!');
        setModal(null);
      })
      .catch((err) => {
        console.error(err);
        toast.error('Failed to remove vendor');
      });
  };

  const confirmDeleteGroup = () => {
    dispatch(deleteVendorGroup(activeGroup._id))
      .unwrap()
      .then(() => {
        toast.success('Group deleted successfully!');
        setModal(null);
      })
      .catch((err) => {
        console.error(err);
        toast.error('Failed to delete group');
      });
  };

  //  Handle Single Vendor Assignment with leadType
  // const handleSingleVendorAssignment = async () => {
  //   if (!leadId) {
  //     toast.error('No lead selected!');
  //     return;
  //   }

  //   if (!selectedSingleVendor) {
  //     toast.error('Please select a vendor');
  //     return;
  //   }

  //   try {
  //     const res = await apiAssignSingleVendor({
  //       leadId,
  //       vendorId: selectedSingleVendor,
  //       leadType, //  PASS leadType
  //     });

  //     if (res?.data?.success) {
  //       const vendor = allVendors.find((v) => v._id === selectedSingleVendor);
  //       toast.success(
  //         `Lead ${isReassign ? 're-assigned' : 'assigned'} to ${vendor?.businessName}!`,
  //       );

  //       setTimeout(() => {
  //         navigate('/', {
  //           state: {
  //             assignedLeadId: leadId,
  //             assignmentType: 'single',
  //             assignmentName: vendor?.businessName,
  //             isReassign,
  //           },
  //           replace: true,
  //         });
  //       }, 500);
  //     }
  //   } catch (error) {
  //     console.error('Assignment failed:', error);
  //     toast.error('Failed to assign vendor');
  //   }
  // };
  const handleSingleVendorAssignment = async () => {
    if (!leadId) {
      toast.error('No lead selected!');
      return;
    }

    if (!selectedSingleVendor) {
      toast.error('Please select a vendor');
      return;
    }

    const vendor = allVendors.find((v) => v._id === selectedSingleVendor);

    if (vendor?.status === 'paused') {
      toast.error('Vendor is paused. Cannot assign leads.');
      return;
    }

    try {
      const res = await apiAssignSingleVendor({
        leadId,
        vendorId: selectedSingleVendor,
        leadType,
      });

      if (res?.data?.success) {
        toast.success(
          `Lead ${isReassign ? 're-assigned' : 'assigned'} to ${vendor?.businessName}!`,
        );

        setTimeout(() => {
          navigate('/', {
            state: {
              assignedLeadId: leadId,
              assignmentType: 'single',
              assignmentName: vendor?.businessName,
              isReassign,
            },
            replace: true,
          });
        }, 500);
      }
    } catch (error) {
      console.error('Assignment failed:', error);
      toast.error('Vendor is paused. Cannot assign or reassign leads.');
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="flex-1 min-w-0 md:ml-64 max-md:pt-16 flex flex-col">
        <div className="bg-white border-b px-6 py-4">
          <div className="flex justify-between">
            <div className="flex border px-2 w-full sm:w-[70%]">
              <input
                className="w-full outline-none text-sm py-2"
                placeholder="Search anything here..."
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3 items-center justify-between mt-2">
            <h1 className="text-2xl md:text-[36px] font-semibold">Vendor Assignment</h1>
            {leadId ? (
              <div
                className={`border px-4 py-2 rounded ${
                  isReassign
                    ? 'bg-orange-50 border-orange-300'
                    : 'bg-blue-50 border-blue-300'
                }`}
              >
                <p
                  className={`text-sm ${
                    isReassign ? 'text-orange-700' : 'text-blue-700'
                  }`}
                >
                  <strong>
                    {isReassign ? 'Re-assigning' : 'Assigning'} lead:
                  </strong>{' '}
                  {leadId}
                </p>
                <p
                  className={`text-xs mt-1 ${
                    isReassign ? 'text-orange-600' : 'text-blue-600'
                  }`}
                >
                  Lead Type:{' '}
                  <strong>
                    {leadType === 'admin' ? 'Admin Lead' : 'Public Lead'}
                  </strong>{' '}
                  • Select a vendor group or single vendor to{' '}
                  {isReassign ? 're-assign' : 'assign'}
                </p>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-300 px-4 py-2 rounded">
                <p className="text-sm text-gray-600">
                  No lead selected - Go to Lead Management
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {/* Vendor Groups Section */}
          <div className="mb-12">
            <div className="bg-white p-4 flex justify-between mb-6 border border-gray-200 rounded">
              <div className="flex gap-4 items-center">
                <label className="text-lg font-medium">Select City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="border border-black px-3 py-2 rounded"
                >
                  <option value="">All Cities</option>
                  {cities.map((c) => (
                    <option key={c._id} value={c.cityName}>
                      {c.cityName}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => navigate('/create-vendor-group')}
                className="border border-black px-4 py-2 flex gap-2 hover:bg-gray-100 rounded"
              >
                <Plus size={16} /> Create Vendor Group
              </button>
            </div>

            {vendorGroupsLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading vendor groups...</p>
              </div>
            ) : vendorGroups.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No vendor groups found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vendorGroups.map((g) => (
                  <VendorGroupCard
                    key={g._id}
                    group={g}
                    leadId={leadId}
                    leadType={leadType}
                    isReassign={isReassign}
                    dispatch={dispatch}
                    navigate={navigate}
                    onView={(grp) => {
                      setActiveGroup(grp);
                      setModal('view');
                    }}
                    onAdd={openAddMembers}
                    onDeleteGroup={(grp) => {
                      setActiveGroup(grp);
                      setModal('deleteGroup');
                    }}
                    onDeleteMember={(grp, m) => {
                      setActiveGroup(grp);
                      setSelectedVendor(m);
                      setModal('deleteMember');
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/*  Single Vendor Window */}
          <div className="space-y-4">
            <h1 className="text-3xl md:text-[43px] font-medium text-black">
              Single Vendor Window
            </h1>

            <div className="flex items-center bg-white p-4 border border-gray-200 rounded gap-2">
              <select
                value={selectedSingleVendor}
                onChange={(e) => setSelectedSingleVendor(e.target.value)}
                className="border border-gray-300 px-3 py-2 w-full max-w-lg rounded outline-none focus:border-blue-500"
                disabled={!leadId}
              >
                <option value="">
                  {leadId ? 'Select Vendor' : 'Select a lead first'}
                </option>
                {allVendors.map((vendor) => (
                  <option key={vendor._id} value={vendor._id}>
                    {vendor.businessName} - {vendor.mainService || 'No Service'}{' '}
                    ({vendor.city || 'No City'})
                  </option>
                ))}
              </select>

              <button
                onClick={handleSingleVendorAssignment}
                disabled={!leadId || !selectedSingleVendor}
                className={`border border-black px-6 py-2 rounded transition-colors ${
                  !leadId || !selectedSingleVendor
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:bg-gray-200'
                }`}
              >
                {isReassign ? 'Re-assign' : 'Assign'}
              </button>
            </div>

            {!leadId && (
              <p className="text-sm text-gray-500 italic">
                To assign a single vendor, first select a lead from the Lead
                Management table
              </p>
            )}
          </div>
        </div>

        {/* Modals */}
        {modal && (
          <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
            <div className="bg-white p-6 w-[calc(100%-2rem)] max-w-[500px] max-h-[80vh] overflow-auto relative rounded shadow-lg">
              <X
                className="absolute right-4 top-4 cursor-pointer hover:text-red-600"
                onClick={() => setModal(null)}
              />

              {modal === 'view' && (
                <>
                  <h2 className="text-xl font-bold mb-4">
                    {activeGroup.groupName} - All Members
                  </h2>
                  <div className="space-y-3">
                    {activeGroup.members.length === 0 ? (
                      <p className="text-gray-500">No members in this group</p>
                    ) : (
                      activeGroup.members.map((m) => (
                        <div
                          key={m._id}
                          className="flex items-center gap-3 p-3 border rounded"
                        >
                          <img
                            src={resolveImageUrl(profile)}
                            alt=""
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="flex-1">
                            <p className="font-medium">{m.businessName}</p>
                            <p className="text-sm text-gray-600">{m.email}</p>
                            <p className="text-xs text-gray-500">
                              {m.mobile} • {m.city}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}

              {modal === 'add' && (
                <>
                  <h2 className="text-xl font-bold mb-4">Add Members</h2>
                  <div className="space-y-2">
                    {availableVendors.length === 0 ? (
                      <p className="text-gray-500">
                        No available vendors for this service
                      </p>
                    ) : (
                      availableVendors.map((v) => (
                        <div
                          key={v._id}
                          className="flex justify-between items-center p-2 border rounded"
                        >
                          <div>
                            <p className="font-medium">{v.businessName}</p>
                            <p className="text-xs text-gray-600">{v.email}</p>
                          </div>
                          <button
                            className="border px-3 py-1 hover:bg-green-50 hover:border-green-600"
                            onClick={() => confirmAddVendor(v._id)}
                          >
                            Add
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}

              {modal === 'deleteMember' && (
                <div className="text-center">
                  <AlertTriangle
                    className="text-red-600 mx-auto mb-4"
                    size={48}
                  />
                  <h2 className="text-xl font-bold mb-2">Remove Member</h2>
                  <p className="text-gray-700 mb-6">
                    Are you sure you want to remove{' '}
                    <strong>{selectedVendor.businessName}</strong> from this
                    group?
                  </p>
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={() => setModal(null)}
                      className="px-4 py-2 border rounded hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmRemoveVendor}
                      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}

              {modal === 'deleteGroup' && (
                <div className="text-center">
                  <AlertTriangle
                    className="text-red-600 mx-auto mb-4"
                    size={48}
                  />
                  <h2 className="text-xl font-bold mb-2">Delete Group</h2>
                  <p className="text-gray-700 mb-6">
                    Are you sure you want to delete the group{' '}
                    <strong>{activeGroup.groupName}</strong>? This action cannot
                    be undone.
                  </p>
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={() => setModal(null)}
                      className="px-4 py-2 border rounded hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmDeleteGroup}
                      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorGroup;
