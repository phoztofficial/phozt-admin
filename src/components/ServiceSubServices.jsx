// [ADMIN] phozt-admin/src/components/Page HomePage/ServiceSubServices.jsx

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllSubServices } from "../redux/subServiceSlice";
/**
 * Tab panel for AddNewServicePage.jsx.
 * Lets the admin pick which SubService cards (managed in
 * SubServiceManagement.jsx) should render below the Hero
 * section on this specific service page.
 *
 * Props:
 *  - servicesData: string[]  (array of selected SubService _ids)
 *  - onUpdate: (nextIds: string[]) => void
 *  - disabled: boolean
 */
const ServiceSubServices = ({ servicesData = [], onUpdate, disabled }) => {
  const dispatch = useDispatch();
  const { subServices, loading } = useSelector((state) => state.subServices);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!subServices || subServices.length === 0) {
      dispatch(fetchAllSubServices());
    }
  }, [dispatch, subServices]);

  // servicesData may arrive as plain ID strings or populated objects
  // (depending on which backend endpoint supplied it) — normalize to IDs.
  const selectedIds = (servicesData || [])
    .map((s) => (typeof s === 'string' ? s : s?._id))
    .filter(Boolean);

  const toggleService = (id) => {
    if (disabled) return;
    const next = selectedIds.includes(id)
      ? selectedIds.filter((sid) => sid !== id)
      : [...selectedIds, id];
    onUpdate(next);
  };

  const filteredSubServices = (subServices || []).filter((sub) =>
    sub.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-black">Services Shown On This Page</h3>
        <span className="text-xs text-gray-500">{selectedIds.length} selected</span>
      </div>

      <input
        type="text"
        placeholder="Search sub-services..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-4 py-2.5 border border-black focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
        disabled={disabled}
      />

      {loading && (
        <p className="text-sm text-gray-500">Loading sub-services...</p>
      )}

      {!loading && filteredSubServices.length === 0 && (
        <p className="text-sm text-gray-500">
          No sub-services found. Add some first in Sub Service Management.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredSubServices.map((sub) => {
          const isSelected = selectedIds.includes(sub._id);
          return (
            <button
              type="button"
              key={sub._id}
              onClick={() => toggleService(sub._id)}
              disabled={disabled}
              className={`text-left border rounded-xl p-4 transition ${
                isSelected
                  ? 'border-purple-600 bg-purple-50'
                  : 'border-gray-300 bg-white hover:border-gray-400'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold bg-gray-100 px-2 py-1 rounded">
                    {sub.category || 'GENERAL'}
                  </span>
                  <h4 className="font-bold mt-2">{sub.title}</h4>
                  {sub.description && (
                    <p className="text-gray-500 text-sm mt-1 line-clamp-2">{sub.description}</p>
                  )}
                </div>
                <div
                  className={`shrink-0 w-5 h-5 rounded border flex items-center justify-center ${
                    isSelected ? 'bg-purple-600 border-purple-600' : 'border-gray-400'
                  }`}
                >
                  {isSelected && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ServiceSubServices;