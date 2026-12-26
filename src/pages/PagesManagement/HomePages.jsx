import { resolveImageUrl } from "../../utils/imageUrl";
import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Sidebar from '../../components/Sidebar';
import edit from '../../assets/Icons/edit1.png';
import deletee from '../../assets/Icons/delete1.png';
import AddNewHomePage from '../../pages/PagesManagement/AddNewHomePage';
import {
  fetchAllHomePages,
  deleteHomePage,
  updateHomePageStatus,
  clearHomePagesError,
  clearHomePagesSuccess,
  setFilters,
  clearFilters,
  fetchHomePageById,
  clearCurrentHomePage,
} from '../../redux/homePageSlice';
import { fetchCities } from '../../redux/citiesSlice';

const HomePages = () => {
  const dispatch = useDispatch();
  const {
    homePages,
    loading,
    error,
    success,
    message,
    pagination,
    filters,
    currentHomePage,
    loadingSingle,
  } = useSelector((state) => state.homepages);

  const { cities } = useSelector((state) => state.cities);

  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHomePageId, setEditingHomePageId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasFetched, setHasFetched] = useState(false);

  // Fetch cities and homepages on component mount
  useEffect(() => {
    dispatch(fetchCities());

    const params = {
      page: currentPage,
      limit: 10,
      ...filters,
      search: searchQuery || undefined,
    };

    dispatch(fetchAllHomePages(params));
    setHasFetched(true);
  }, [dispatch, currentPage, filters]);

  // Handle search with debounce
  useEffect(() => {
    if (!hasFetched) return;

    const timer = setTimeout(() => {
      const params = {
        page: 1,
        limit: 10,
        ...filters,
        search: searchQuery || undefined,
      };
      dispatch(fetchAllHomePages(params));
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, dispatch, filters, hasFetched]);

  // Handle success and error messages
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearHomePagesError());
    }

    if (success && message) {
      toast.success(message);
      dispatch(clearHomePagesSuccess());
    }
  }, [error, success, message, dispatch]);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleEdit = (homePage) => {
    // Fetch the complete homepage data by ID
    dispatch(fetchHomePageById(homePage._id));
    setEditingHomePageId(homePage._id);
    setIsModalOpen(true);
  };

  const handleDelete = (homePageId) => {
    if (
      window.confirm(
        'Are you sure you want to delete this homepage? This action cannot be undone.',
      )
    ) {
      dispatch(deleteHomePage(homePageId));
    }
  };

  const handleStatusChange = (homePageId, currentStatus) => {
    const newStatus = currentStatus === 'Published' ? 'Draft' : 'Published';
    dispatch(updateHomePageStatus({ homePageId, status: newStatus }));
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterChange = (filterType, value) => {
    dispatch(setFilters({ [filterType]: value }));
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    dispatch(clearFilters());
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingHomePageId(null);
    dispatch(clearCurrentHomePage());

    // Refresh the list
    const params = {
      page: currentPage,
      limit: 10,
      ...filters,
      search: searchQuery || undefined,
    };
    dispatch(fetchAllHomePages(params));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Helper function to get city name from ObjectId
  const getCityName = (page) => {
    // Get the location ObjectId from basicInfo
    const locationId = page.basicInfo?.location;

    if (!locationId) return 'N/A';

    // Find the city in the cities array
    const city = cities.find((city) => city._id === locationId);

    if (city) {
      return city.cityName || city.name || 'N/A';
    }

    return 'N/A';
  };

  // Helper function to format city name for display
  const formatCityName = (city) => {
    if (!city || city === 'N/A') return 'N/A';
    // Capitalize first letter of each word
    return city
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  if (loading && !hasFetched) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex flex-col min-w-0 md:ml-64 max-md:pt-16 flex-1">
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
              <p className="mt-4 text-gray-600">Loading homepages...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex flex-col min-w-0 md:ml-64 max-md:pt-16 flex-1">
        <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4 flex justify-between items-start flex-shrink-0">
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex flex-wrap gap-3 justify-between items-center mt-2 w-full">
              <div className="flex items-center border border-gray-300 rounded px-2 w-full sm:w-[70%]">
                <Search size={18} className="text-gray-400 mr-2" />
                <input
                  type="text"
                  placeholder="Search by title, slug, city, or content..."
                  value={searchQuery}
                  onChange={handleSearch}
                  className="py-2 text-sm w-full outline-none"
                />
              </div>

              <div className="flex items-center gap-3 ml-4">
                <span className="text-gray-900 font-medium">Admin</span>
                <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-white font-semibold">
                  A
                </div>
              </div>
            </div>
            <h1 className="text-2xl md:text-[32px] font-semibold text-black">
              Home Pages According to City and Services
            </h1>
          </div>
        </div>

        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
              <div>
                <h1 className="text-xl md:text-[28px] font-bold">Home Pages</h1>
                <p className="text-sm text-gray-600">
                  {pagination.totalItems || 0} total pages •{' '}
                  {pagination.totalPages || 0} pages
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <select
                    value={filters.status || ''}
                    onChange={(e) =>
                      handleFilterChange('status', e.target.value)
                    }
                    className="px-3 py-1.5 border border-black text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">All Status</option>
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                    <option value="Inactive">Inactive</option>
                  </select>

                  {/* Location filter dropdown */}
                  <select
                    value={filters.location || ''}
                    onChange={(e) =>
                      handleFilterChange('location', e.target.value)
                    }
                    className="px-3 py-1.5 border border-black text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">All Locations</option>
                    {cities
                      .filter((city) => city.isActive !== false)
                      .map((city) => (
                        <option key={city._id} value={city._id}>
                          {city.cityName || city.name}
                        </option>
                      ))}
                  </select>

                  {(filters.status || filters.location || searchQuery) && (
                    <button
                      onClick={clearAllFilters}
                      className="px-3 py-1.5 border border-black text-sm hover:bg-gray-50"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>

                <button
                  onClick={() => {
                    setEditingHomePageId(null);
                    setIsModalOpen(true);
                  }}
                  disabled={loading}
                  className="px-4 py-2 bg-white border border-black text-sm font-medium hover:bg-gray-50 flex items-center gap-2 disabled:opacity-50"
                >
                  <span className="text-lg">+</span> Add New Home Page
                </button>
              </div>
            </div>

            {loading && (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-600"></div>
                <p className="mt-2 text-gray-600">Loading homepages...</p>
              </div>
            )}

            {!loading && error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-700">
                  Error loading homepages. Please try again.
                </p>
                <button
                  onClick={() => {
                    const params = {
                      page: currentPage,
                      limit: 10,
                      ...filters,
                      search: searchQuery || undefined,
                    };
                    dispatch(fetchAllHomePages(params));
                  }}
                  className="mt-2 text-sm text-purple-600 hover:text-purple-800"
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && (
              <div className="bg-white rounded-lg shadow">
                <div className="overflow-x-auto">
                  <table className="w-full max-md:block max-md:overflow-x-auto max-md:whitespace-nowrap border-collapse border border-black">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-black border border-black">
                          Title
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-black border border-black">
                          Location
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-black border border-black">
                          Slug
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-black border border-black">
                          Status
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-black border border-black">
                          Updated
                        </th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-black border border-black">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {homePages && homePages.length === 0 ? (
                        <tr>
                          <td
                            colSpan="6"
                            className="px-6 py-8 text-center text-gray-500 border border-black"
                          >
                            No homepages found. Create your first homepage!
                          </td>
                        </tr>
                      ) : (
                        homePages?.map((page) => {
                          const cityName = getCityName(page);
                          const formattedCityName = formatCityName(cityName);

                          return (
                            <tr key={page._id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-sm text-black border border-black">
                                <div className="font-medium">
                                  {page.basicInfo?.pageTitle || 'Untitled'}
                                </div>
                                {page.basicInfo?.h1Description && (
                                  <div className="text-xs text-gray-500 truncate max-w-xs">
                                    {page.basicInfo.h1Description.substring(
                                      0,
                                      80,
                                    )}
                                    ...
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4 text-sm text-black border border-black">
                                <div className="font-medium capitalize">
                                  {formattedCityName}
                                </div>
                                {page.basicInfo?.bannerImage && (
                                  <div className="text-xs text-gray-500">
                                    Has banner image
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4 text-sm text-black border border-black">
                                <div className="font-mono text-xs break-all">
                                  {page.basicInfo?.slugUrl || '/'}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-black border border-black">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                      page.basicInfo?.status === 'Published'
                                        ? 'bg-green-100 text-green-800'
                                        : page.basicInfo?.status === 'Draft'
                                          ? 'bg-yellow-100 text-yellow-800'
                                          : 'bg-red-100 text-red-800'
                                    }`}
                                  >
                                    {page.basicInfo?.status || 'Draft'}
                                  </span>
                                  <button
                                    onClick={() =>
                                      handleStatusChange(
                                        page._id,
                                        page.basicInfo?.status,
                                      )
                                    }
                                    className="text-xs text-purple-600 hover:text-purple-800"
                                    disabled={loading}
                                  >
                                    {page.basicInfo?.status === 'Published'
                                      ? 'Draft'
                                      : 'Publish'}
                                  </button>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-black border border-black">
                                {formatDate(page.updatedAt)}
                              </td>
                              <td className="px-6 py-4 text-sm text-black border border-black">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleEdit(page)}
                                    className="p-1 hover:bg-gray-100 rounded"
                                    title="Edit"
                                    disabled={loading}
                                  >
                                    <img
                                      src={resolveImageUrl(edit)}
                                      alt="Edit"
                                      className="w-4 h-4"
                                    />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(page._id)}
                                    className="p-1 hover:bg-gray-100 rounded"
                                    title="Delete"
                                    disabled={loading}
                                  >
                                    <img
                                      src={resolveImageUrl(deletee)}
                                      alt="Delete"
                                      className="w-4 h-4"
                                    />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!loading && pagination.totalPages > 1 && (
              <div className="px-6 py-4 border-black border flex items-center justify-between mt-4">
                <div className="text-sm text-black">
                  Showing {(currentPage - 1) * pagination.itemsPerPage + 1}–
                  {Math.min(
                    currentPage * pagination.itemsPerPage,
                    pagination.totalItems,
                  )}
                  of {pagination.totalItems} pages
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={!pagination.hasPreviousPage || loading}
                    className="p-2 text-gray-600 hover:text-gray-900 disabled:text-gray-300 disabled:cursor-not-allowed"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from(
                      { length: Math.min(5, pagination.totalPages) },
                      (_, i) => {
                        const page = i + 1;
                        if (page <= pagination.totalPages) {
                          return (
                            <button
                              key={page}
                              onClick={() => handlePageChange(page)}
                              disabled={loading}
                              className={`w-8 h-8 rounded ${
                                currentPage === page
                                  ? 'bg-black text-white'
                                  : 'text-gray-700 hover:bg-gray-100'
                              } disabled:opacity-50`}
                            >
                              {page}
                            </button>
                          );
                        }
                        return null;
                      },
                    )}

                    {pagination.totalPages > 5 &&
                      currentPage < pagination.totalPages - 2 && (
                        <span className="px-2 text-gray-600">...</span>
                      )}

                    {currentPage > 5 &&
                      currentPage <= pagination.totalPages - 2 && (
                        <>
                          <button
                            onClick={() => handlePageChange(currentPage)}
                            disabled={loading}
                            className="w-8 h-8 rounded bg-black text-white disabled:opacity-50"
                          >
                            {currentPage}
                          </button>
                          {currentPage < pagination.totalPages - 2 && (
                            <span className="px-2 text-gray-600">...</span>
                          )}
                        </>
                      )}

                    {pagination.totalPages > 5 && (
                      <button
                        onClick={() => handlePageChange(pagination.totalPages)}
                        disabled={loading}
                        className={`w-8 h-8 rounded ${
                          currentPage === pagination.totalPages
                            ? 'bg-black text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                        } disabled:opacity-50`}
                      >
                        {pagination.totalPages}
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={!pagination.hasNextPage || loading}
                    className="p-2 text-gray-600 hover:text-gray-900 disabled:text-gray-300 disabled:cursor-not-allowed"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <AddNewHomePage
          onClose={handleModalClose}
          editMode={!!editingHomePageId}
          homePageId={editingHomePageId}
        />
      )}
    </div>
  );
};

export default HomePages;
