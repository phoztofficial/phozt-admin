import { resolveImageUrl } from "../../utils/imageUrl";
// [ADMIN] phozt-admin/src/pages/PagesManagement/SubServicePages.jsx

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import Sidebar from '../../components/Sidebar';
import edit from '../../assets/Icons/edit1.png';
import deletee from '../../assets/Icons/delete1.png';
import AddNewSubServicePage from '../../pages/PagesManagement/AddNewSubServicePage';

import {
  fetchAllSubServices,
  deleteSubService,
  clearSubServiceError,
  clearSubServiceSuccess,
} from '../../redux/subServiceSlice';

const SubServicePages = () => {
  const dispatch = useDispatch();

  const {
    subServices = [],
    loading = false,
    error = null,
    success = false,
    message = '',
  } = useSelector((state) => state.subServices || {});

  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubServiceId, setEditingSubServiceId] = useState(null);

  const fetchingRef = useRef(false);

  useEffect(() => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    dispatch(fetchAllSubServices()).finally(() => {
      fetchingRef.current = false;
    });
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(typeof error === 'string' ? error : 'Something went wrong');
      dispatch(clearSubServiceError());
    }
    if (success && message) {
      toast.success(message);
      dispatch(clearSubServiceSuccess());
    }
  }, [error, success, message, dispatch]);

  const handleSearch = (e) => setSearchQuery(e.target.value);

  const filteredSubServices = subServices.filter((s) =>
    (s.title || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (subService) => {
    setEditingSubServiceId(subService._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this sub-service?')) {
      await dispatch(deleteSubService(id));
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingSubServiceId(null);
    dispatch(fetchAllSubServices());
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex flex-col min-w-0 md:ml-64 max-md:pt-16 flex-1">
        {/* HEADER */}
        <div className="bg-white border-b px-6 py-4">
          <div className="flex flex-wrap gap-3 justify-between items-center">
            <div className="flex items-center border rounded px-3 w-full sm:w-[70%]">
              <Search size={18} className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Search sub-service pages..."
                value={searchQuery}
                onChange={handleSearch}
                className="w-full py-2 outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="font-medium">Admin</span>
              <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                A
              </div>
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-semibold mt-4">
            Sub Service Pages
          </h1>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap gap-3 justify-between mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Sub Service Pages</h2>
              <p className="text-gray-600 text-sm">
                {filteredSubServices.length} total sub-services
              </p>
            </div>

            <button
              onClick={() => {
                setEditingSubServiceId(null);
                setIsModalOpen(true);
              }}
              className="border px-4 py-2"
            >
              + Add New Sub Service Page
            </button>
          </div>

          {loading && <div className="text-center py-10">Loading...</div>}

          {!loading && (
            <div className="bg-white shadow rounded">
              <table className="w-full max-md:block max-md:overflow-x-auto max-md:whitespace-nowrap border-collapse border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-3">Title</th>
                    <th className="border p-3">Category</th>
                    <th className="border p-3">Navigation Service</th>
                    <th className="border p-3">Slug</th>
                    <th className="border p-3">Status</th>
                    <th className="border p-3">Updated</th>
                    <th className="border p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubServices.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center p-8">
                        No sub-service pages found
                      </td>
                    </tr>
                  ) : (
                    filteredSubServices.map((s) => (
                      <tr key={s._id}>
                        <td className="border p-4">
                          <div className="font-medium">{s.title || 'Untitled'}</div>
                        </td>
                        <td className="border p-4">{s.category || 'N/A'}</td>
                        <td className="border p-4">
                          {s.navigationService?.title || 'N/A'}
                        </td>
                        <td className="border p-4 text-sm">
                          {s.basicInfo?.slugUrl || '—'}
                        </td>
                        <td className="border p-4">
                          <span
                            className={
                              s.basicInfo?.status === 'Published'
                                ? 'bg-green-100 text-green-700 px-3 py-1 rounded'
                                : 'bg-yellow-100 text-yellow-700 px-3 py-1 rounded'
                            }
                          >
                            {s.basicInfo?.status || 'Draft'}
                          </span>
                        </td>
                        <td className="border p-4">{formatDate(s.updatedAt)}</td>
                        <td className="border p-4">
                          <div className="flex gap-3">
                            <button onClick={() => handleEdit(s)}>
                              <img src={resolveImageUrl(edit)} className="w-5" alt="edit" />
                            </button>
                            <button onClick={() => handleDelete(s._id)}>
                              <img src={resolveImageUrl(deletee)} className="w-5" alt="delete" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <AddNewSubServicePage
          onClose={handleModalClose}
          editMode={!!editingSubServiceId}
          subServiceId={editingSubServiceId}
        />
      )}
    </div>
  );
};

export default SubServicePages;