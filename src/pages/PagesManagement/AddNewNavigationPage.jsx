// [ADMIN] phozt-admin/src/pages/PagesManagement/AddNewNavigationPage.jsx

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  createNavigation,
  updateNavigation,
  clearError,
  clearSuccess,
} from '../../redux/navigationSlice';

const AddNewNavigationPage = ({ onClose, editMode = false, navigationId = null }) => {
  const dispatch = useDispatch();

  const { navigations = [], loading, error, success } = useSelector(
    (state) => state.navigation || {}
  );

  const isSubmitting = loading;

  const existing = editMode
    ? navigations.find((n) => n._id === navigationId)
    : null;

  const [title, setTitle] = useState(existing?.title || '');
  const [info, setInfo] = useState(existing?.info || '');
  const [active, setActive] = useState(existing?.active ?? true);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (success) {
      toast.success(editMode ? 'Navigation updated' : 'Navigation created');
      dispatch(clearSuccess());
      onClose && onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    const data = { title: title.trim(), info: info.trim(), active };

    if (editMode) {
      dispatch(updateNavigation({ id: navigationId, data }));
    } else {
      dispatch(createNavigation(data));
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose && onClose();
      }}
    >
      <div className="bg-white w-[calc(100%-2rem)] max-w-[500px] p-6 rounded">
        <h2 className="text-xl font-semibold mb-4">
          {editMode ? 'Edit Navigation Service' : 'Add New Navigation Service'}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              disabled={isSubmitting}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Info</label>
            <textarea
              value={info}
              onChange={(e) => setInfo(e.target.value)}
              className="w-full border px-3 py-2 rounded resize-none"
              rows={3}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="active"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              disabled={isSubmitting}
            />
            <label htmlFor="active" className="text-sm font-medium">
              Active
            </label>
          </div>

          <div className="flex justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="border px-4 py-2 rounded disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-purple-600 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddNewNavigationPage;