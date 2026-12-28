// [ADMIN] CityManagement.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Search, Plus, Loader2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from '../../components/Sidebar';
import city1 from '../../assets/Icons/city1.png';
import { resolveImageUrl } from '../../utils/imageUrl';
import {
  fetchCities, fetchCityStatistics, toggleCityStatus, deleteCity, clearError,
  clearSuccess, fetchCitiesWithPagination, createNewCity, updateCity,
} from '../../redux/citiesSlice';

const EMPTY_FORM = { cityName: '', pinCode: '', isActive: true, areas: [], proCount: 0 };

const inputClass = (hasError) =>
  `w-full min-w-0 border px-3 py-2 text-base sm:text-sm outline-none focus:ring-2 focus:ring-purple-500 ${
    hasError ? 'border-red-500' : 'border-black'
  }`;

const formatAreas = (areas) => {
  if (!areas?.length) return 'No areas added';
  const names = areas.slice(0, 5).map((a) => a.areaName).join(', ');
  return areas.length > 5 ? `${names}... +${areas.length - 5} more` : names;
};

const CityManagement = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // 'add' | 'edit' | null
  const [selectedCity, setSelectedCity] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { cities, statistics, loading, error, success, pagination } =
    useSelector((state) => state.cities);

  useEffect(() => {
    dispatch(fetchCities());
    dispatch(fetchCityStatistics());
  }, [dispatch]);

  // Free the temporary preview URL when it changes
  useEffect(() => () => {
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
  }, [preview]);

  const openModal = (type, city = null) => {
    setSelectedCity(city);
    setFormData(
      city
        ? {
            cityName: city.cityName || '',
            pinCode: city.pinCode || '',
            isActive: city.isActive ?? true,
            areas: city.areas || [],
            proCount: city.proCount ?? 0,
          }
        : EMPTY_FORM
    );
    setImageFile(null);
    setPreview(city?.cityImage || null);
    setErrors({});
    setModal(type);
  };

  const closeModal = () => setModal(null);

  useEffect(() => {
    if (success) {
      setModal(null);
      dispatch(fetchCities());
      dispatch(fetchCityStatistics());
      dispatch(clearSuccess());
    }
    if (error) {
      console.error('Error:', error);
      setErrors((prev) => ({ ...prev, submit: error }));
      dispatch(clearError());
    }
  }, [success, error, dispatch]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = {};
    if (formData.cityName.trim().length < 2) found.cityName = 'Enter at least 2 characters';
    if (!/^\d{6}$/.test(formData.pinCode)) found.pinCode = 'Pin code must be 6 digits';
    setErrors(found);
    if (Object.keys(found).length) return;

    const data = new FormData();
    ['cityName', 'pinCode', 'isActive', 'proCount'].forEach((key) => data.append(key, formData[key]));
    data.append('areas', JSON.stringify(formData.areas));
    if (imageFile) data.append('cityImage', imageFile);

    setIsSubmitting(true);
    try {
      const action = modal === 'edit'
        ? updateCity({ id: selectedCity._id, cityData: data })
        : createNewCity(data);
      await dispatch(action).unwrap();
    } catch (err) {
      setErrors((prev) => ({ ...prev, submit: err?.message || err || 'Failed to save city' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (id) => {
    await dispatch(toggleCityStatus(id));
    dispatch(fetchCities());
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this city?')) return;
    await dispatch(deleteCity(id));
    dispatch(fetchCityStatistics());
  };

  const changePage = useCallback((next) => {
    setPage(next);
    dispatch(fetchCitiesWithPagination({ page: next, limit: 10 }));
  }, [dispatch]);

  const filtered = cities.filter(
    (c) => c.cityName.toLowerCase().includes(searchTerm.toLowerCase()) || c.pinCode.includes(searchTerm)
  );
  const totalAreas = cities.reduce((sum, c) => sum + (c.totalLocalAreas || 0), 0);
  const stats = [
    ['Cities', statistics?.totalCities || cities.length],
    ['Local Areas', statistics?.totalAreas || totalAreas],
  ];

  return (
    <div className="flex h-dvh bg-gray-50">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col md:ml-64 max-md:pt-16">
        <header className="shrink-0 border-b border-black bg-white px-3 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex min-w-0 flex-1 items-center border border-black px-2">
              <Search size={18} className="mr-2 shrink-0" />
              <input
                placeholder="Search anything here....."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-w-0 py-2 text-base outline-none sm:text-sm"
              />
            </div>
            <span className="hidden font-medium sm:block">Admin</span>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-300 font-semibold text-white">A</div>
          </div>
          <h1 className="mt-2 text-xl font-semibold md:text-[32px]">City & Local Area Management</h1>
        </header>

        <main className="flex-1 overflow-auto p-3 md:p-6">
          <div className="border border-black bg-white p-3 md:p-6">
            <div className="mb-4 grid grid-cols-2 gap-3">
              {stats.map(([label, value]) => (
                <div key={label} className="border border-black bg-gray-50 p-3 md:p-4">
                  <div className="text-2xl font-bold">{loading ? '...' : value}</div>
                  <div className="flex items-center justify-between gap-2 text-sm md:text-[20px]">
                    <span>{label}</span>
                    <img src={city1} alt="" className="h-8 w-8 object-contain md:h-10 md:w-10" />
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:justify-between">
              <input
                placeholder="Search cities by name or pincode"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`${inputClass()} sm:max-w-md`}
              />
              <button onClick={() => openModal('add')} className="flex shrink-0 items-center justify-center gap-2 border border-black px-4 py-2 text-sm font-medium">
                <Plus className="h-4 w-4" /> Add New City
              </button>
            </div>

            {loading && (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            )}

            {error && !loading && (
              <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-red-700">Error: {error}</div>
            )}

            {!loading && !error && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filtered.map((city) => (
                    <div
                      key={city._id}
                      className="min-w-0 cursor-pointer border border-black bg-white p-3 hover:shadow-md md:p-4"
                      onClick={() =>
                        navigate('/local-area-details', {
                          state: {
                            cityId: city._id,
                            cityName: city.cityName,
                            cityPinCode: city.pinCode,
                            cityIsActive: city.isActive,
                            cityTotalAreas: city.totalLocalAreas || 0,
                          },
                        })
                      }
                    >
                      {city.cityImage && (
                        <img src={resolveImageUrl(city.cityImage)} alt={city.cityName} className="mb-3 h-40 w-full rounded object-cover" />
                      )}

                      <h3 className="mb-2 break-words text-lg font-semibold">{city.cityName}</h3>

                      <div className="mb-2 grid grid-cols-3 gap-2" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => handleToggle(city._id)} className={`border py-2 text-xs ${city.isActive ? 'border-green-300 bg-green-100 text-green-800' : 'border-gray-300 bg-gray-100'}`}>
                          {city.isActive ? 'Active' : 'Inactive'}
                        </button>
                        <button onClick={() => openModal('edit', city)} className="border border-black bg-gray-100 py-2 text-xs">Edit</button>
                        <button onClick={() => handleDelete(city._id)} className="border border-red-300 bg-red-50 py-2 text-xs text-red-700">Delete</button>
                      </div>

                      {[['Total Local Areas', city.totalLocalAreas || 0], ['Professionals Count', city.proCount || 0]].map(([label, value]) => (
                        <div key={label} className="flex justify-between border-b border-black py-2 text-sm">
                          <span>{label}:</span>
                          <span className="font-medium">{value}</span>
                        </div>
                      ))}
                      <p className="break-words pt-2 text-sm">Areas: {formatAreas(city.areas)}</p>
                    </div>
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-center gap-3 text-sm">
                    <button onClick={() => changePage(page - 1)} disabled={page === 1} className="border border-black px-3 py-2 disabled:opacity-50">Previous</button>
                    <span>Page {page} of {pagination.totalPages}</span>
                    <button onClick={() => changePage(page + 1)} disabled={page === pagination.totalPages} className="border border-black px-3 py-2 disabled:opacity-50">Next</button>
                  </div>
                )}

                {!filtered.length && searchTerm && (
                  <p className="py-8 text-center text-gray-500">No cities found matching "{searchTerm}"</p>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-lg border border-black bg-white">
            <div className="flex items-center justify-between border-b border-black p-4">
              <h2 className="text-xl font-semibold">{modal === 'edit' ? 'Edit City' : 'Add New City'}</h2>
              <button type="button" aria-label="Close" onClick={closeModal} disabled={isSubmitting} className="p-2">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-4">
              {[
                ['cityName', 'City Name *', { type: 'text' }],
                ['pinCode', 'Pin Code *', { type: 'text', inputMode: 'numeric', maxLength: 6 }],
                ['proCount', 'Professionals Count', { type: 'number', min: 0 }],
              ].map(([name, label, props]) => (
                <label key={name} className="block text-sm font-medium">
                  {label}
                  <input {...props} name={name} value={formData[name]} onChange={handleChange} disabled={isSubmitting} className={`mt-1 ${inputClass(errors[name])}`} />
                  {errors[name] && <span className="text-red-600">{errors[name]}</span>}
                </label>
              ))}

              <label className="block text-sm font-medium">
                City Image
                <input type="file" accept="image/*" onChange={handleImage} disabled={isSubmitting} className="mt-1 w-full border border-black p-2 text-sm" />
              </label>
              {preview && (
                <img src={resolveImageUrl(preview)} alt="Preview" className="h-28 w-full rounded border border-black object-cover" />
              )}

              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} disabled={isSubmitting} className="h-5 w-5" />
                Active City
              </label>

              {errors.submit && (
                <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errors.submit}</div>
              )}

              <div className="grid grid-cols-2 gap-3 border-t border-black pt-4">
                <button type="button" onClick={closeModal} disabled={isSubmitting} className="border border-black py-2 text-sm font-medium">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex items-center justify-center gap-2 bg-black py-2 text-sm font-medium text-white disabled:opacity-50">
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {modal === 'edit' ? 'Update' : 'Add City'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CityManagement;