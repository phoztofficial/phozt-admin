// import { useEffect, useState } from 'react';
// import { apiAdminUpdateVendor, apiGetAllCities } from '../../service/api';

// const VendorOverview = ({ vendor }) => {
//   const [formData, setFormData] = useState({});
//   const [isEditing, setIsEditing] = useState(false);
//   const [message, setMessage] = useState('');
//   const [messageType, setMessageType] = useState('');
//   const [cities, setCities] = useState([]);

//   useEffect(() => {
//     if (vendor) {
//       setFormData({
//         businessName: vendor.businessName || '',
//         contactPersonName: vendor.contactPersonName || '',
//         whatsappNumber: vendor.whatsappNumber || '',
//         address: vendor.address || '',
//         city: vendor.city || '',
//         mobile: vendor.mobile || '',
//         facebookLink: vendor.facebookLink || '',
//         instagramLink: vendor.instagramLink || '',
//         youtubeLink: vendor.youtubeLink || '',
//       });
//     }
//   }, [vendor]);

//   useEffect(() => {
//     const fetchCities = async () => {
//       try {
//         const res = await apiGetAllCities();
//         setCities(res?.data?.data || []);
//       } catch (error) {
//         console.error('Failed to fetch cities', error);
//       }
//     };

//     fetchCities();
//   }, []);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };
//   const handleUpdate = async () => {
//     try {
//       await apiAdminUpdateVendor(vendor._id, formData);

//       setMessage('Vendor updated successfully');
//       setMessageType('success');
//       setIsEditing(false);

//       setTimeout(() => {
//         setMessage('');
//         setMessageType('');
//       }, 3000);
//     } catch (err) {
//       setMessage(err.response?.data?.message || 'Update failed');
//       setMessageType('error');

//       setTimeout(() => {
//         setMessage('');
//         setMessageType('');
//       }, 3000);
//     }
//   };

//   return (
//     <div className="p-6">
//       {message && (
//         <p
//           className={`mb-4 text-sm font-medium ${
//             messageType === 'success' ? 'text-green-600' : 'text-red-600'
//           }`}
//         >
//           {message}
//         </p>
//       )}

//       <div className="flex justify-end mb-4">
//         {!isEditing ? (
//           <button
//             className="px-8 py-2.5 border border-gray-800 text-black hover:bg-gray-50 transition-colors disabled:opacity-50"
//             onClick={() => setIsEditing(true)}
//           >
//             Edit Vendor
//           </button>
//         ) : (
//           <div className="flex gap-4">
//             <button
//               className="px-8 py-2.5 border border-gray-800 text-black hover:bg-gray-50 transition-colors disabled:opacity-50"
//               onClick={() => setIsEditing(false)}
//             >
//               Cancel
//             </button>
//             <button
//               className="px-8 py-2.5 border border-gray-800 text-black hover:bg-gray-50 transition-colors disabled:opacity-50"
//               onClick={handleUpdate}
//             >
//               Update
//             </button>
//           </div>
//         )}
//       </div>

//       <div className="bg-white border border-black p-8 space-y-6">
//         {[
//           ['BUSINESS NAME', 'businessName'],
//           ['CONTACT PERSON', 'contactPersonName'],
//           ['WHATSAPP NUMBER', 'whatsappNumber'],
//           ['MOBILE', 'mobile'],
//         ].map(([label, key]) => (
//           <div key={key} className="grid grid-cols-3 gap-4 items-center">
//             <label className="text-sm font-medium">{label}</label>
//             <input
//               name={key}
//               value={formData[key]}
//               onChange={handleChange}
//               disabled={!isEditing}
//               className="col-span-2 px-4 py-2 border border-gray-300 disabled:bg-gray-100"
//             />
//           </div>
//         ))}

//         {/* ✅ CITY DROPDOWN GOES HERE */}
//         <div className="grid grid-cols-3 gap-4 items-center">
//           <label className="text-sm font-medium">CITY</label>
//           <select
//             name="city"
//             value={formData.city}
//             onChange={handleChange}
//             disabled={!isEditing}
//             className="col-span-2 px-4 py-2 border border-gray-300 disabled:bg-gray-100"
//           >
//             <option value="">Select City</option>
//             {cities.map((city) => (
//               <option key={city._id} value={city.cityName}>
//                 {city.cityName}
//               </option>
//             ))}
//           </select>
//         </div>

//         {[
//           ['FACEBOOK', 'facebookLink'],
//           ['INSTAGRAM', 'instagramLink'],
//           ['YOUTUBE', 'youtubeLink'],
//         ].map(([label, key]) => (
//           <div key={key} className="grid grid-cols-3 gap-4 items-center">
//             <label className="text-sm font-medium">{label}</label>
//             <input
//               name={key}
//               value={formData[key]}
//               onChange={handleChange}
//               disabled={!isEditing}
//               className="col-span-2 px-4 py-2 border border-gray-300 disabled:bg-gray-100"
//             />
//           </div>
//         ))}

//         {/* ADDRESS stays at the bottom */}
//         <div className="grid grid-cols-3 gap-4 items-start">
//           <label className="text-sm font-medium">ADDRESS</label>
//           <textarea
//             name="address"
//             rows="3"
//             value={formData.address}
//             onChange={handleChange}
//             disabled={!isEditing}
//             className="col-span-2 px-4 py-2 border border-gray-300 disabled:bg-gray-100"
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default VendorOverview;
import { useEffect, useState, useCallback } from 'react';
import {
  apiAdminUpdateVendor,
  apiGetAllCities,
  apiGetVendorProfileByAdmin,
} from '../../service/api';

const VendorOverview = ({ vendor }) => {
  const [formData, setFormData] = useState({});
  const [vendorData, setVendorData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [cities, setCities] = useState([]);
  const [fetchLoading, setFetchLoading] = useState(true);

  const refetchVendor = useCallback(async () => {
    if (!vendor?._id) return;
    try {
      setFetchLoading(true);
      const res = await apiGetVendorProfileByAdmin(vendor._id);
      setVendorData(res?.data?.vendor || null);
    } catch (err) {
      console.error('Failed to fetch vendor', err);
    } finally {
      setFetchLoading(false);
    }
  }, [vendor?._id]);

  useEffect(() => {
    refetchVendor();
  }, [refetchVendor]);

  useEffect(() => {
    if (vendorData) {
      setFormData({
        businessName: vendorData.businessName || '',
        contactPersonName: vendorData.contactPersonName || '',
        whatsappNumber: vendorData.whatsappNumber || '',
        address: vendorData.address || '',
        city: vendorData.city || '',
        mobile: vendorData.mobile || '',
        facebookLink: vendorData.facebookLink || '',
        instagramLink: vendorData.instagramLink || '',
        youtubeLink: vendorData.youtubeLink || '',
      });
    }
  }, [vendorData]);

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await apiGetAllCities();
        setCities(res?.data?.data || []);
      } catch (error) {
        console.error('Failed to fetch cities', error);
      }
    };
    fetchCities();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    try {
      await apiAdminUpdateVendor(vendor._id, formData);
      await refetchVendor();

      setMessage('Vendor updated successfully');
      setMessageType('success');
      setIsEditing(false);

      setTimeout(() => {
        setMessage('');
        setMessageType('');
      }, 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed');
      setMessageType('error');

      setTimeout(() => {
        setMessage('');
        setMessageType('');
      }, 3000);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-800" />
        <span className="ml-3 text-gray-600 text-sm">Loading vendor...</span>
      </div>
    );
  }
  return (
    <div className="p-6">
      {message && (
        <p
          className={`mb-4 text-sm font-medium ${
            messageType === 'success' ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {message}
        </p>
      )}

      <div className="flex justify-end mb-4">
        {!isEditing ? (
          <button
            className="px-8 py-2.5 border border-gray-800 text-black hover:bg-gray-50 transition-colors disabled:opacity-50"
            onClick={() => setIsEditing(true)}
          >
            Edit Vendor
          </button>
        ) : (
          <div className="flex gap-4">
            <button
              className="px-8 py-2.5 border border-gray-800 text-black hover:bg-gray-50 transition-colors disabled:opacity-50"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
            <button
              className="px-8 py-2.5 border border-gray-800 text-black hover:bg-gray-50 transition-colors disabled:opacity-50"
              onClick={handleUpdate}
            >
              Update
            </button>
          </div>
        )}
      </div>

      <div className="bg-white border border-black p-8 space-y-6">
        {[
          ['BUSINESS NAME', 'businessName'],
          ['CONTACT PERSON', 'contactPersonName'],
          ['WHATSAPP NUMBER', 'whatsappNumber'],
          ['MOBILE', 'mobile'],
        ].map(([label, key]) => (
          <div key={key} className="grid grid-cols-3 gap-4 items-center">
            <label className="text-sm font-medium">{label}</label>
            <input
              name={key}
              value={formData[key] || ''}
              onChange={handleChange}
              disabled={!isEditing}
              className="col-span-2 px-4 py-2 border border-gray-300 disabled:bg-gray-100"
            />
          </div>
        ))}

        {/* CITY DROPDOWN */}
        <div className="grid grid-cols-3 gap-4 items-center">
          <label className="text-sm font-medium">CITY</label>
          <select
            name="city"
            value={formData.city || ''}
            onChange={handleChange}
            disabled={!isEditing}
            className="col-span-2 px-4 py-2 border border-gray-300 disabled:bg-gray-100"
          >
            <option value="">Select City</option>
            {cities.map((city) => (
              <option key={city._id} value={city.cityName}>
                {city.cityName}
              </option>
            ))}
          </select>
        </div>

        {[
          ['FACEBOOK', 'facebookLink'],
          ['INSTAGRAM', 'instagramLink'],
          ['YOUTUBE', 'youtubeLink'],
        ].map(([label, key]) => (
          <div key={key} className="grid grid-cols-3 gap-4 items-center">
            <label className="text-sm font-medium">{label}</label>
            <input
              name={key}
              value={formData[key] || ''}
              onChange={handleChange}
              disabled={!isEditing}
              className="col-span-2 px-4 py-2 border border-gray-300 disabled:bg-gray-100"
            />
          </div>
        ))}

        {/* ADDRESS */}
        <div className="grid grid-cols-3 gap-4 items-start">
          <label className="text-sm font-medium">ADDRESS</label>
          <textarea
            name="address"
            rows="3"
            value={formData.address || ''}
            onChange={handleChange}
            disabled={!isEditing}
            className="col-span-2 px-4 py-2 border border-gray-300 disabled:bg-gray-100"
          />
        </div>
      </div>
    </div>
  );
};

export default VendorOverview;
