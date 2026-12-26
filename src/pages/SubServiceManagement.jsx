// [ADMIN] phozt-admin/src/pages/SubServiceManagement.jsx

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllNavigations } from '../redux/navigationSlice';
import { fetchAllSubServices, createSubService } from '../redux/subServiceSlice'; // ← changed import source
import Sidebar from '../components/Sidebar';
import { Plus } from 'lucide-react';
import { toast } from 'react-toastify';

const SubServiceManagement = () => {
  const dispatch = useDispatch();
  const { navigations } = useSelector((state) => state.navigation);
  const { subServices, loading, error, success, message } = useSelector((state) => state.subServices);

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'CORPORATE',
    description: '',
    eventCount: '195+ Events',
    duration: '30-90 Days',
    startingPrice: 'From 2.5L',
    includedServices: '',
    navigationService: '',
    image: null,
  });

useEffect(() => {
  dispatch(fetchAllSubServices());
}, [dispatch]);

useEffect(() => {
  if (error) {
    toast.error(error);
  }

  if (success && message) {
    toast.success(message);
    setShowModal(false);
  }
}, [error, success, message]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append('title', formData.title);
    fd.append('category', formData.category);
    fd.append('description', formData.description);
    fd.append('eventCount', formData.eventCount);
    fd.append('duration', formData.duration);
    fd.append('startingPrice', formData.startingPrice);
    fd.append('navigationService', formData.navigationService);

    formData.includedServices
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((s) => fd.append('includedServices', s)); // multiple entries, same key

    if (formData.image) fd.append('image', formData.image);

    dispatch(createSubService(fd));
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 min-w-0 md:ml-64 max-md:pt-16 p-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Sub Service Page Management</h1>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-black text-white flex items-center gap-2 rounded hover:bg-gray-800"
          >
            <Plus size={18} /> Add New Sub Service Card
          </button>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {subServices.map((sub) => (
            <div key={sub._id} className="bg-white border border-gray-300 rounded-xl p-5 shadow-sm">
              <span className="text-xs font-semibold bg-gray-100 px-2 py-1 rounded">
                {sub.category || 'GENERAL'}
              </span>
              <h3 className="text-xl font-bold mt-2">{sub.title}</h3>
              <p className="text-gray-500 text-sm mt-1">{sub.description}</p>
              <div className="flex gap-2 mt-3">
                <span className="text-xs bg-gray-50 border px-2 py-1 rounded">{sub.eventCount}</span>
                <span className="text-xs bg-gray-50 border px-2 py-1 rounded">{sub.duration}</span>
                <span className="text-xs bg-gray-50 border px-2 py-1 rounded">{sub.startingPrice}</span>
              </div>
            </div>
          ))}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-xl w-[500px] max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4">Add Sub Service</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium">Select Parent Service</label>
                  <select
                    className="w-full border p-2 rounded mt-1"
                    value={formData.navigationService}
                    onChange={(e) => setFormData({ ...formData, navigationService: e.target.value })}
                    required
                  >
                    <option value="">Select Navigation Service</option>
                    {navigations.map((nav) => (
                      <option key={nav._id} value={nav._id}>{nav.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium">Category Badge</label>
                  <input
                    type="text"
                    placeholder="e.g. CORPORATE or WEDDING"
                    className="w-full border p-2 rounded mt-1"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium">Card Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Product Launch Events"
                    className="w-full border p-2 rounded mt-1"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium">Description</label>
                  <textarea
                    className="w-full border p-2 rounded mt-1"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text" placeholder="195+ Events"
                    className="border p-2 rounded text-sm"
                    value={formData.eventCount}
                    onChange={(e) => setFormData({ ...formData, eventCount: e.target.value })}
                  />
                  <input
                    type="text" placeholder="30-90 Days"
                    className="border p-2 rounded text-sm"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  />
                  <input
                    type="text" placeholder="From 2.5L"
                    className="border p-2 rounded text-sm"
                    value={formData.startingPrice}
                    onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium">Included Services (comma separated)</label>
                  <input
                    type="text"
                    placeholder="Photography, Decoration, Catering"
                    className="w-full border p-2 rounded mt-1"
                    value={formData.includedServices}
                    onChange={(e) => setFormData({ ...formData, includedServices: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium">Card Image (optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="w-full border p-2 rounded mt-1"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">
                    Cancel
                  </button>
                  <button type="submit" disabled={loading} className="px-4 py-2 bg-black text-white rounded disabled:opacity-50">
                    {loading ? 'Saving...' : 'Save Card'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubServiceManagement;